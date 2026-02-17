// Copyright (C) 2026 Tazweej Online Team
// SPDX-License-Identifier: AGPL-3.0-only

import type { Session } from "@auth/core/types";
import { eq } from "drizzle-orm";
import { getContext } from "telefunc";
import type { dbD1 } from "../database/drizzle/db";
import { auditLogs, matchmakers, seekers, users } from "../database/drizzle/schema/tazweej";

export type Db = ReturnType<typeof dbD1>;

export function getRequestContext() {
  return getContext() as { db: Db; session?: Session | null };
}

export function requireSession() {
  const context = getRequestContext();
  const userId = context.session?.user?.id;
  if (!userId) throw new Error("Unauthorized.");
  return { db: context.db, session: context.session, userId };
}

export async function ensureUser(db: Db, userId: string) {
  const existing = await db.select().from(users).where(eq(users.id, userId)).get();
  if (existing) return existing;
  await db.insert(users).values({ id: userId });
  const created = await db.select().from(users).where(eq(users.id, userId)).get();
  if (!created) throw new Error("Unable to create user record.");
  return created;
}

export async function requireRole(db: Db, userId: string, role: "seeker" | "matchmaker" | "admin") {
  const user = await ensureUser(db, userId);
  if (user.role !== role) {
    throw new Error("Forbidden.");
  }
  return user;
}

export async function getMatchmakerByUserId(db: Db, userId: string) {
  const matchmaker = await db.select().from(matchmakers).where(eq(matchmakers.userId, userId)).get();
  if (!matchmaker) throw new Error("Matchmaker profile not found.");
  return matchmaker;
}

export async function getSeekerByUserId(db: Db, userId: string) {
  const seeker = await db.select().from(seekers).where(eq(seekers.userId, userId)).get();
  if (!seeker) throw new Error("Seeker profile not found.");
  return seeker;
}

export async function logAudit(
  db: Db,
  eventType: string,
  actorUserId: string | null,
  entityType: string,
  entityId: string,
  data: Record<string, unknown> = {},
) {
  await db.insert(auditLogs).values({
    eventType,
    actorUserId,
    entityType,
    entityId,
    dataJson: JSON.stringify(data),
  });
}

export function generatePublicCode() {
  const letters = "ABCDEFGHJKLMNPQRSTUVWXYZ";
  const letter = letters[Math.floor(Math.random() * letters.length)];
  const digits = Math.floor(1000 + Math.random() * 9000);
  return `TZ-${letter}${digits}`;
}
