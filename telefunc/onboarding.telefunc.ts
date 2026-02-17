// Copyright (C) 2026 Tazweej Online Team
// SPDX-License-Identifier: AGPL-3.0-only

import { eq } from "drizzle-orm";
import { matchmakers, seekers } from "../database/drizzle/schema/tazweej";
import { Db, ensureUser, generatePublicCode, getSeekerByUserId, logAudit, requireRole, requireSession } from "./shared";

export async function listMatchmakersPublic() {
  const { db } = requireSession();
  return db
    .select({
      id: matchmakers.id,
      displayName: matchmakers.displayName,
      gender: matchmakers.gender,
      sectFocus: matchmakers.sectFocus,
      location: matchmakers.location,
      bio: matchmakers.bio,
      isVerified: matchmakers.isVerified,
    })
    .from(matchmakers)
    .all();
}

export async function createMatchmakerProfile(data: {
  displayName: string;
  gender: "male" | "female";
  sectFocus?: "sunni" | "shia" | "both" | "";
  location: string;
  bio?: string | null;
}) {
  const { db, userId } = requireSession();
  await requireRole(db, userId, "matchmaker");
  await ensureUser(db, userId);

  const existing = await db.select().from(matchmakers).where(eq(matchmakers.userId, userId)).get();

  if (existing) {
    await db
      .update(matchmakers)
      .set({
        displayName: data.displayName,
        gender: data.gender,
        sectFocus: data.sectFocus ? (data.sectFocus as "sunni" | "shia" | "both") : null,
        location: data.location,
        bio: data.bio ?? null,
      })
      .where(eq(matchmakers.id, existing.id));
    await logAudit(db, "matchmaker.updated", userId, "matchmaker", String(existing.id));
    return { id: existing.id };
  }

  const result = await db
    .insert(matchmakers)
    .values({
      userId,
      displayName: data.displayName,
      gender: data.gender,
      sectFocus: data.sectFocus ? (data.sectFocus as "sunni" | "shia" | "both") : null,
      location: data.location,
      bio: data.bio ?? null,
    })
    .returning({ id: matchmakers.id })
    .get();
  const newId = result?.id ?? 0;
  await logAudit(db, "matchmaker.created", userId, "matchmaker", String(newId));
  return { id: newId };
}

async function generateUniquePublicCode(db: Db) {
  for (let i = 0; i < 6; i += 1) {
    const code = generatePublicCode();
    const existing = await db.select().from(seekers).where(eq(seekers.publicCode, code)).get();
    if (!existing) return code;
  }
  throw new Error("Unable to generate unique public code.");
}

export async function createOrUpdateSeekerProfile(data: {
  gender: "male" | "female";
  sect: "sunni" | "shia";
  birthYear: number;
  location: string;
  waliRequired: boolean;
  waliName?: string | null;
  waliContact?: string | null;
  preferencesJson: string;
  privateNotes?: string | null;
}) {
  const { db, userId } = requireSession();
  await requireRole(db, userId, "seeker");
  await ensureUser(db, userId);

  const existing = await db.select().from(seekers).where(eq(seekers.userId, userId)).get();
  if (existing) {
    await db
      .update(seekers)
      .set({
        gender: data.gender,
        sect: data.sect,
        birthYear: data.birthYear,
        location: data.location,
        waliRequired: data.waliRequired,
        waliName: data.waliName ?? null,
        waliContact: data.waliContact ?? null,
        preferencesJson: data.preferencesJson,
        privateNotes: data.privateNotes ?? null,
      })
      .where(eq(seekers.id, existing.id));
    await logAudit(db, "seeker.updated", userId, "seeker", String(existing.id));
    return { id: existing.id };
  }

  const publicCode = await generateUniquePublicCode(db);
  const result = await db
    .insert(seekers)
    .values({
      userId,
      matchmakerId: null,
      pendingMatchmakerId: null,
      publicCode,
      gender: data.gender,
      sect: data.sect,
      birthYear: data.birthYear,
      location: data.location,
      waliRequired: data.waliRequired,
      waliName: data.waliName ?? null,
      waliContact: data.waliContact ?? null,
      preferencesJson: data.preferencesJson,
      privateNotes: data.privateNotes ?? null,
    })
    .returning({ id: seekers.id })
    .get();
  const newId = result?.id ?? 0;
  await logAudit(db, "seeker.created", userId, "seeker", String(newId));
  return { id: newId };
}

export async function chooseMatchmaker(matchmakerId: number) {
  const { db, userId } = requireSession();
  await requireRole(db, userId, "seeker");
  const seeker = await getSeekerByUserId(db, userId);
  const target = await db.select().from(matchmakers).where(eq(matchmakers.id, matchmakerId)).get();
  if (!target) throw new Error("Matchmaker not found.");

  if (!seeker.matchmakerId) {
    await db.update(seekers).set({ matchmakerId }).where(eq(seekers.id, seeker.id));
    await logAudit(db, "seeker.matchmaker_selected", userId, "seeker", String(seeker.id), { matchmakerId });
    return { status: "selected" };
  }

  if (seeker.matchmakerId === matchmakerId) {
    return { status: "unchanged" };
  }

  await db.update(seekers).set({ pendingMatchmakerId: matchmakerId }).where(eq(seekers.id, seeker.id));
  await logAudit(db, "seeker.matchmaker_change_requested", userId, "seeker", String(seeker.id), {
    matchmakerId,
  });
  return { status: "requested" };
}
