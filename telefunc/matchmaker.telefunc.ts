// Copyright (C) 2026 Tazweej Online Team
// SPDX-License-Identifier: AGPL-3.0-only

import { and, eq, inArray, or } from "drizzle-orm";
import { consents, proposals, seekers } from "../database/drizzle/schema/tazweej";
import { getMatchmakerByUserId, logAudit, requireRole, requireSession } from "./shared";

const formatSeekerLabel = (seeker: typeof seekers.$inferSelect | undefined, includeLocation = false) => {
  if (!seeker) return "Unknown";
  const base = `${seeker.publicCode} (${seeker.gender}, ${seeker.sect}`;
  return includeLocation ? `${base}, ${seeker.location})` : `${base})`;
};

export async function listAssignedSeekers() {
  const { db, userId } = requireSession();
  await requireRole(db, userId, "matchmaker");
  const matchmaker = await getMatchmakerByUserId(db, userId);

  const assigned = await db
    .select({
      id: seekers.id,
      publicCode: seekers.publicCode,
      gender: seekers.gender,
      sect: seekers.sect,
      location: seekers.location,
    })
    .from(seekers)
    .where(eq(seekers.matchmakerId, matchmaker.id))
    .all();

  const pendingRequests = await db
    .select({
      id: seekers.id,
      publicCode: seekers.publicCode,
      gender: seekers.gender,
      sect: seekers.sect,
      location: seekers.location,
    })
    .from(seekers)
    .where(eq(seekers.pendingMatchmakerId, matchmaker.id))
    .all();

  return { assigned, pendingRequests };
}

export async function approveMatchmakerChange(seekerId: number) {
  const { db, userId } = requireSession();
  await requireRole(db, userId, "matchmaker");
  const matchmaker = await getMatchmakerByUserId(db, userId);
  const seeker = await db.select().from(seekers).where(eq(seekers.id, seekerId)).get();
  if (!seeker) throw new Error("Seeker not found.");
  if (seeker.pendingMatchmakerId !== matchmaker.id) {
    throw new Error("No pending request for this seeker.");
  }

  await db
    .update(seekers)
    .set({ matchmakerId: matchmaker.id, pendingMatchmakerId: null })
    .where(eq(seekers.id, seekerId));
  await logAudit(db, "seeker.matchmaker_change_approved", userId, "seeker", String(seekerId), {
    matchmakerId: matchmaker.id,
  });
  return { ok: true };
}

export async function getAssignedSeeker(seekerId: number) {
  const { db, userId } = requireSession();
  await requireRole(db, userId, "matchmaker");
  const matchmaker = await getMatchmakerByUserId(db, userId);
  const seeker = await db
    .select()
    .from(seekers)
    .where(and(eq(seekers.id, seekerId), eq(seekers.matchmakerId, matchmaker.id)))
    .get();
  if (!seeker) throw new Error("Seeker not found.");

  let preferencesSummary = "";
  try {
    const parsed = JSON.parse(seeker.preferencesJson);
    preferencesSummary = String(parsed?.summary ?? "");
  } catch {
    preferencesSummary = "";
  }

  return {
    id: seeker.id,
    publicCode: seeker.publicCode,
    gender: seeker.gender,
    sect: seeker.sect,
    birthYear: seeker.birthYear,
    location: seeker.location,
    waliRequired: seeker.waliRequired,
    waliName: seeker.waliName,
    waliContact: seeker.waliContact,
    preferencesSummary,
    privateNotes: seeker.privateNotes,
  };
}

export async function createProposal(data: {
  fromSeekerId: number;
  toSeekerPublicCode: string;
  marriageType: "standard" | "misyar" | "mutah";
  mutahDuration?: string | null;
  mutahConditions?: string | null;
  mahr?: string | null;
}) {
  const { db, userId } = requireSession();
  await requireRole(db, userId, "matchmaker");
  const matchmaker = await getMatchmakerByUserId(db, userId);

  const fromSeeker = await db.select().from(seekers).where(eq(seekers.id, data.fromSeekerId)).get();
  if (!fromSeeker || fromSeeker.matchmakerId !== matchmaker.id) {
    throw new Error("Invalid source seeker.");
  }

  const toSeeker = await db.select().from(seekers).where(eq(seekers.publicCode, data.toSeekerPublicCode)).get();
  if (!toSeeker || !toSeeker.matchmakerId) {
    throw new Error("Target seeker not found or unassigned.");
  }

  if (data.marriageType === "misyar" && !(fromSeeker.sect === "sunni" && toSeeker.sect === "sunni")) {
    throw new Error("Misyar proposals require both seekers to be Sunni.");
  }
  if (data.marriageType === "mutah") {
    if (!(fromSeeker.sect === "shia" && toSeeker.sect === "shia")) {
      throw new Error("Mutah proposals require both seekers to be Shia.");
    }
    if (!data.mutahDuration || !data.mutahConditions) {
      throw new Error("Mutah proposals require duration and conditions.");
    }
  }

  const result = await db
    .insert(proposals)
    .values({
      createdByMatchmakerId: matchmaker.id,
      fromSeekerId: fromSeeker.id,
      toSeekerId: toSeeker.id,
      toMatchmakerId: toSeeker.matchmakerId,
      marriageType: data.marriageType,
      mutahDuration: data.mutahDuration ?? null,
      mutahConditions: data.mutahConditions ?? null,
      mahr: data.mahr ?? null,
      status: "sent",
    })
    .returning({ id: proposals.id })
    .get();
  const proposalId = result?.id ?? 0;
  await logAudit(db, "proposal.created", userId, "proposal", String(proposalId), {
    fromSeekerId: fromSeeker.id,
    toSeekerId: toSeeker.id,
  });
  return { id: proposalId };
}

export async function listProposalsInboxOutbox() {
  const { db, userId } = requireSession();
  await requireRole(db, userId, "matchmaker");
  const matchmaker = await getMatchmakerByUserId(db, userId);

  const items = await db
    .select()
    .from(proposals)
    .where(or(eq(proposals.createdByMatchmakerId, matchmaker.id), eq(proposals.toMatchmakerId, matchmaker.id)))
    .all();

  const seekerIds = Array.from(new Set(items.flatMap((p) => [p.fromSeekerId, p.toSeekerId])));
  const seekerRows = seekerIds.length
    ? await db.select().from(seekers).where(inArray(seekers.id, seekerIds)).all()
    : [];
  const seekerMap = new Map(seekerRows.map((row) => [row.id, row]));

  const inbox = [];
  const outbox = [];

  for (const proposal of items) {
    const fromSeeker = seekerMap.get(proposal.fromSeekerId);
    const toSeeker = seekerMap.get(proposal.toSeekerId);
    const fromLabel = formatSeekerLabel(fromSeeker, proposal.createdByMatchmakerId !== matchmaker.id);
    const toLabel = formatSeekerLabel(toSeeker, proposal.createdByMatchmakerId === matchmaker.id);
    const payload = {
      id: proposal.id,
      status: proposal.status,
      marriageType: proposal.marriageType,
      fromSeekerLabel: fromLabel,
      toSeekerLabel: toLabel,
    };
    if (proposal.createdByMatchmakerId === matchmaker.id) {
      outbox.push(payload);
    } else {
      inbox.push(payload);
    }
  }

  return { inbox, outbox };
}

export async function getMatchmakerProposal(proposalId: number) {
  const { db, userId } = requireSession();
  await requireRole(db, userId, "matchmaker");
  const matchmaker = await getMatchmakerByUserId(db, userId);
  const proposal = await db.select().from(proposals).where(eq(proposals.id, proposalId)).get();
  if (!proposal) throw new Error("Proposal not found.");
  if (proposal.createdByMatchmakerId !== matchmaker.id && proposal.toMatchmakerId !== matchmaker.id) {
    throw new Error("Forbidden.");
  }

  const fromSeeker = await db.select().from(seekers).where(eq(seekers.id, proposal.fromSeekerId)).get();
  const toSeeker = await db.select().from(seekers).where(eq(seekers.id, proposal.toSeekerId)).get();
  const requireWali = Boolean(fromSeeker?.waliRequired || toSeeker?.waliRequired);

  const consentRows = await db.select().from(consents).where(eq(consents.proposalId, proposalId)).all();
  const consentsList = consentRows.map((row) => ({
    id: row.id,
    actorType: row.actorType,
    decision: row.decision,
    createdAtLabel: new Date(row.createdAt).toLocaleDateString("en-US"),
  }));

  return {
    id: proposal.id,
    status: proposal.status,
    marriageType: proposal.marriageType,
    fromSeekerLabel: formatSeekerLabel(fromSeeker, proposal.createdByMatchmakerId !== matchmaker.id),
    toSeekerLabel: formatSeekerLabel(toSeeker, proposal.createdByMatchmakerId === matchmaker.id),
    mahr: proposal.mahr,
    mutahDuration: proposal.mutahDuration,
    mutahConditions: proposal.mutahConditions,
    requiresWali: requireWali,
    consents: consentsList,
  };
}

export async function updateProposalStatus(proposalId: number, status: "under_review" | "rejected") {
  const { db, userId } = requireSession();
  await requireRole(db, userId, "matchmaker");
  const matchmaker = await getMatchmakerByUserId(db, userId);
  const proposal = await db.select().from(proposals).where(eq(proposals.id, proposalId)).get();
  if (!proposal) throw new Error("Proposal not found.");
  if (proposal.createdByMatchmakerId !== matchmaker.id && proposal.toMatchmakerId !== matchmaker.id) {
    throw new Error("Forbidden.");
  }

  await db.update(proposals).set({ status, updatedAt: Date.now() }).where(eq(proposals.id, proposalId));
  await logAudit(db, "proposal.status_updated", userId, "proposal", String(proposalId), { status });
  return { ok: true };
}

export async function requestReveal(proposalId: number) {
  const { db, userId } = requireSession();
  await requireRole(db, userId, "matchmaker");
  const matchmaker = await getMatchmakerByUserId(db, userId);
  const proposal = await db.select().from(proposals).where(eq(proposals.id, proposalId)).get();
  if (!proposal) throw new Error("Proposal not found.");
  if (proposal.createdByMatchmakerId !== matchmaker.id && proposal.toMatchmakerId !== matchmaker.id) {
    throw new Error("Forbidden.");
  }
  if (!["sent", "under_review"].includes(proposal.status)) {
    throw new Error("Proposal is not ready for consent.");
  }

  await db
    .update(proposals)
    .set({ status: "consent_requested", updatedAt: Date.now() })
    .where(eq(proposals.id, proposalId));
  await logAudit(db, "proposal.consent_requested", userId, "proposal", String(proposalId));
  return { ok: true };
}

export async function recordWaliConsent(proposalId: number, note?: string) {
  const { db, userId } = requireSession();
  await requireRole(db, userId, "matchmaker");
  const matchmaker = await getMatchmakerByUserId(db, userId);
  const proposal = await db.select().from(proposals).where(eq(proposals.id, proposalId)).get();
  if (!proposal) throw new Error("Proposal not found.");
  if (proposal.createdByMatchmakerId !== matchmaker.id && proposal.toMatchmakerId !== matchmaker.id) {
    throw new Error("Forbidden.");
  }

  const existing = await db
    .select()
    .from(consents)
    .where(and(eq(consents.proposalId, proposalId), eq(consents.actorType, "wali")))
    .get();
  if (existing) return { ok: true };

  await db.insert(consents).values({
    proposalId,
    actorType: "wali",
    actorId: `wali:${matchmaker.id}`,
    decision: "accepted",
    note: note ?? null,
  });
  await logAudit(db, "proposal.wali_consented", userId, "proposal", String(proposalId));
  return { ok: true };
}

export async function grantReveal(proposalId: number) {
  const { db, userId } = requireSession();
  await requireRole(db, userId, "matchmaker");
  const matchmaker = await getMatchmakerByUserId(db, userId);
  const proposal = await db.select().from(proposals).where(eq(proposals.id, proposalId)).get();
  if (!proposal) throw new Error("Proposal not found.");
  if (proposal.createdByMatchmakerId !== matchmaker.id && proposal.toMatchmakerId !== matchmaker.id) {
    throw new Error("Forbidden.");
  }
  if (proposal.status !== "accepted") {
    throw new Error("Proposal must be accepted before reveal.");
  }

  const seekersRows = await db
    .select()
    .from(seekers)
    .where(inArray(seekers.id, [proposal.fromSeekerId, proposal.toSeekerId]))
    .all();
  const requiresWali = seekersRows.some((row) => row.waliRequired);
  if (requiresWali) {
    const waliConsent = await db
      .select()
      .from(consents)
      .where(and(eq(consents.proposalId, proposalId), eq(consents.actorType, "wali")))
      .get();
    if (!waliConsent) {
      throw new Error("Wali consent required before reveal.");
    }
  }

  await db
    .update(proposals)
    .set({ status: "revealed", revealedAt: Date.now(), updatedAt: Date.now() })
    .where(eq(proposals.id, proposalId));
  await logAudit(db, "proposal.revealed", userId, "proposal", String(proposalId));
  return { ok: true };
}
