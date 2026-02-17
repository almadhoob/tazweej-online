// Copyright (C) 2026 Tazweej Online Team
// SPDX-License-Identifier: AGPL-3.0-only

import { and, eq, inArray, or } from "drizzle-orm";
import { consents, matchmakers, proposals, seekers } from "../database/drizzle/schema/tazweej";
import { getSeekerByUserId, logAudit, requireRole, requireSession } from "./shared";

function parsePreferences(preferencesJson: string) {
  try {
    const parsed = JSON.parse(preferencesJson);
    if (parsed && typeof parsed === "object" && "summary" in parsed) {
      return String(parsed.summary ?? "");
    }
  } catch {
    return "";
  }
  return "";
}

export async function getMySeekerProfile() {
  const { db, userId } = requireSession();
  await requireRole(db, userId, "seeker");
  const seeker = await getSeekerByUserId(db, userId);
  const matchmaker = seeker.matchmakerId
    ? await db
        .select({ id: matchmakers.id, displayName: matchmakers.displayName, location: matchmakers.location })
        .from(matchmakers)
        .where(eq(matchmakers.id, seeker.matchmakerId))
        .get()
    : null;
  const pendingMatchmaker = seeker.pendingMatchmakerId
    ? await db
        .select({ id: matchmakers.id, displayName: matchmakers.displayName, location: matchmakers.location })
        .from(matchmakers)
        .where(eq(matchmakers.id, seeker.pendingMatchmakerId))
        .get()
    : null;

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
    preferencesSummary: parsePreferences(seeker.preferencesJson),
    privateNotes: seeker.privateNotes,
    matchmaker,
    pendingMatchmaker,
  };
}

export async function listMyProposals() {
  const { db, userId } = requireSession();
  await requireRole(db, userId, "seeker");
  const seeker = await getSeekerByUserId(db, userId);
  const items = await db
    .select()
    .from(proposals)
    .where(or(eq(proposals.fromSeekerId, seeker.id), eq(proposals.toSeekerId, seeker.id)))
    .all();

  const seekerIds = Array.from(new Set(items.flatMap((p) => [p.fromSeekerId, p.toSeekerId])));
  const seekerRows = seekerIds.length
    ? await db.select().from(seekers).where(inArray(seekers.id, seekerIds)).all()
    : [];
  const seekerMap = new Map(seekerRows.map((row) => [row.id, row]));

  return items.map((proposal) => {
    const counterpartyId = proposal.fromSeekerId === seeker.id ? proposal.toSeekerId : proposal.fromSeekerId;
    const counterparty = seekerMap.get(counterpartyId);
    const label =
      proposal.status === "revealed" && counterparty
        ? `${counterparty.publicCode} (${counterparty.gender}, ${counterparty.sect}, ${counterparty.location})`
        : (counterparty?.publicCode ?? "Unknown");
    return {
      id: proposal.id,
      status: proposal.status,
      marriageType: proposal.marriageType,
      counterpartyLabel: label,
    };
  });
}

export async function getMyProposal(proposalId: number) {
  const { db, userId } = requireSession();
  await requireRole(db, userId, "seeker");
  const seeker = await getSeekerByUserId(db, userId);
  const proposal = await db.select().from(proposals).where(eq(proposals.id, proposalId)).get();
  if (!proposal) throw new Error("Proposal not found.");
  if (proposal.fromSeekerId !== seeker.id && proposal.toSeekerId !== seeker.id) {
    throw new Error("Forbidden.");
  }
  const counterpartyId = proposal.fromSeekerId === seeker.id ? proposal.toSeekerId : proposal.fromSeekerId;
  const counterparty = await db.select().from(seekers).where(eq(seekers.id, counterpartyId)).get();
  const label =
    proposal.status === "revealed" && counterparty
      ? `${counterparty.publicCode} (${counterparty.gender}, ${counterparty.sect}, ${counterparty.location})`
      : (counterparty?.publicCode ?? "Unknown");

  return {
    id: proposal.id,
    status: proposal.status,
    marriageType: proposal.marriageType,
    counterpartyLabel: label,
    mahr: proposal.mahr,
    mutahDuration: proposal.mutahDuration,
    mutahConditions: proposal.mutahConditions,
    canDecide: proposal.status === "consent_requested",
  };
}

export async function decideProposal(proposalId: number, decision: "accepted" | "rejected", note?: string) {
  const { db, userId } = requireSession();
  await requireRole(db, userId, "seeker");
  const seeker = await getSeekerByUserId(db, userId);
  const proposal = await db.select().from(proposals).where(eq(proposals.id, proposalId)).get();
  if (!proposal) throw new Error("Proposal not found.");
  if (proposal.fromSeekerId !== seeker.id && proposal.toSeekerId !== seeker.id) {
    throw new Error("Forbidden.");
  }
  if (proposal.status !== "consent_requested") {
    throw new Error("Proposal is not ready for consent.");
  }

  const existing = await db
    .select()
    .from(consents)
    .where(
      and(
        eq(consents.proposalId, proposalId),
        eq(consents.actorType, "seeker"),
        eq(consents.actorId, String(seeker.id)),
      ),
    )
    .get();
  if (existing) throw new Error("You already responded to this proposal.");

  await db.insert(consents).values({
    proposalId,
    actorType: "seeker",
    actorId: String(seeker.id),
    decision,
    note: note ?? null,
  });

  if (decision === "rejected") {
    await db.update(proposals).set({ status: "rejected", updatedAt: Date.now() }).where(eq(proposals.id, proposalId));
  } else {
    const seekerConsents = await db
      .select({ actorId: consents.actorId })
      .from(consents)
      .where(
        and(eq(consents.proposalId, proposalId), eq(consents.actorType, "seeker"), eq(consents.decision, "accepted")),
      )
      .all();
    const actorIds = seekerConsents.map((row) => row.actorId);
    const hasFrom = actorIds.includes(String(proposal.fromSeekerId));
    const hasTo = actorIds.includes(String(proposal.toSeekerId));
    if (hasFrom && hasTo) {
      await db.update(proposals).set({ status: "accepted", updatedAt: Date.now() }).where(eq(proposals.id, proposalId));
    }
  }

  await logAudit(db, "proposal.seeker_decision", userId, "proposal", String(proposalId), {
    decision,
  });
  return { ok: true };
}
