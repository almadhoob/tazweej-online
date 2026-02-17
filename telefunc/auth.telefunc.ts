// Copyright (C) 2026 Tazweej Online Team
// SPDX-License-Identifier: AGPL-3.0-only

import { eq } from "drizzle-orm";
import { matchmakers, seekers, users } from "../database/drizzle/schema/tazweej";
import { ensureUser, logAudit, requireSession } from "./shared";

export async function getMe() {
  const { db, userId } = requireSession();
  const user = await ensureUser(db, userId);
  const seekerProfile = await db
    .select({ id: seekers.id, matchmakerId: seekers.matchmakerId, pendingMatchmakerId: seekers.pendingMatchmakerId })
    .from(seekers)
    .where(eq(seekers.userId, userId))
    .get();
  const matchmakerProfile = await db
    .select({ id: matchmakers.id })
    .from(matchmakers)
    .where(eq(matchmakers.userId, userId))
    .get();

  return {
    user: { id: user.id, role: user.role },
    seekerProfile: seekerProfile ?? null,
    matchmakerProfile: matchmakerProfile ?? null,
  };
}

export async function setRole(role: "seeker" | "matchmaker") {
  const { db, userId } = requireSession();
  const user = await ensureUser(db, userId);
  if (user.role) {
    throw new Error("Role already set.");
  }
  await db.update(users).set({ role }).where(eq(users.id, userId));
  await logAudit(db, "user.role_set", userId, "user", userId, { role });
  return { ok: true };
}
