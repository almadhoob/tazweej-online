// Copyright (C) 2026 Tazweej Online Team
// SPDX-License-Identifier: AGPL-3.0-only

import { sql } from "drizzle-orm";
import { index, integer, sqliteTable, text, uniqueIndex } from "drizzle-orm/sqlite-core";

const createdAt = integer("created_at", { mode: "timestamp_ms" })
  .notNull()
  .default(sql`(unixepoch() * 1000)`);

const updatedAt = integer("updated_at", { mode: "timestamp_ms" })
  .notNull()
  .default(sql`(unixepoch() * 1000)`);

export const users = sqliteTable("users", {
  id: text("id").primaryKey(),
  role: text("role", { enum: ["matchmaker", "seeker", "admin"] }),
  createdAt,
});

export const matchmakers = sqliteTable(
  "matchmakers",
  {
    id: integer("id", { mode: "number" }).primaryKey({ autoIncrement: true }),
    userId: text("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    displayName: text("display_name").notNull(),
    gender: text("gender", { enum: ["male", "female"] }).notNull(),
    sectFocus: text("sect_focus", { enum: ["sunni", "shia", "both"] }),
    location: text("location").notNull(),
    bio: text("bio"),
    isVerified: integer("is_verified", { mode: "boolean" }).notNull().default(false),
    createdAt,
  },
  (table) => ({
    userIdUnique: uniqueIndex("matchmakers_user_id_unique").on(table.userId),
    sectFocusIdx: index("matchmakers_sect_focus_idx").on(table.sectFocus),
  }),
);

export const seekers = sqliteTable(
  "seekers",
  {
    id: integer("id", { mode: "number" }).primaryKey({ autoIncrement: true }),
    userId: text("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    matchmakerId: integer("matchmaker_id", { mode: "number" }).references(() => matchmakers.id),
    pendingMatchmakerId: integer("pending_matchmaker_id", { mode: "number" }).references(() => matchmakers.id),
    publicCode: text("public_code").notNull(),
    gender: text("gender", { enum: ["male", "female"] }).notNull(),
    sect: text("sect", { enum: ["sunni", "shia"] }).notNull(),
    birthYear: integer("birth_year", { mode: "number" }).notNull(),
    location: text("location").notNull(),
    waliRequired: integer("wali_required", { mode: "boolean" }).notNull().default(false),
    waliName: text("wali_name"),
    waliContact: text("wali_contact"),
    preferencesJson: text("preferences_json").notNull().default("{}"),
    privateNotes: text("private_notes"),
    createdAt,
  },
  (table) => ({
    userIdUnique: uniqueIndex("seekers_user_id_unique").on(table.userId),
    matchmakerIdx: index("seekers_matchmaker_idx").on(table.matchmakerId),
    publicCodeIdx: index("seekers_public_code_idx").on(table.publicCode),
  }),
);

export const proposals = sqliteTable(
  "proposals",
  {
    id: integer("id", { mode: "number" }).primaryKey({ autoIncrement: true }),
    createdByMatchmakerId: integer("created_by_matchmaker_id", { mode: "number" })
      .notNull()
      .references(() => matchmakers.id),
    fromSeekerId: integer("from_seeker_id", { mode: "number" })
      .notNull()
      .references(() => seekers.id),
    toSeekerId: integer("to_seeker_id", { mode: "number" })
      .notNull()
      .references(() => seekers.id),
    toMatchmakerId: integer("to_matchmaker_id", { mode: "number" })
      .notNull()
      .references(() => matchmakers.id),
    marriageType: text("marriage_type", { enum: ["standard", "misyar", "mutah"] }).notNull(),
    mutahDuration: text("mutah_duration"),
    mutahConditions: text("mutah_conditions"),
    mahr: text("mahr"),
    status: text("status", {
      enum: ["draft", "sent", "under_review", "consent_requested", "accepted", "rejected", "revealed"],
    }).notNull(),
    createdAt,
    updatedAt,
    revealedAt: integer("revealed_at", { mode: "timestamp_ms" }),
  },
  (table) => ({
    statusIdx: index("proposals_status_idx").on(table.status),
    toMatchmakerIdx: index("proposals_to_matchmaker_idx").on(table.toMatchmakerId),
    createdAtIdx: index("proposals_created_at_idx").on(table.createdAt),
  }),
);

export const consents = sqliteTable("consents", {
  id: integer("id", { mode: "number" }).primaryKey({ autoIncrement: true }),
  proposalId: integer("proposal_id", { mode: "number" })
    .notNull()
    .references(() => proposals.id, { onDelete: "cascade" }),
  actorType: text("actor_type", { enum: ["seeker", "wali", "matchmaker"] }).notNull(),
  actorId: text("actor_id").notNull(),
  decision: text("decision", { enum: ["accepted", "rejected"] }).notNull(),
  note: text("note"),
  createdAt,
});

export const auditLogs = sqliteTable("audit_logs", {
  id: integer("id", { mode: "number" }).primaryKey({ autoIncrement: true }),
  eventType: text("event_type").notNull(),
  actorUserId: text("actor_user_id").references(() => users.id),
  entityType: text("entity_type").notNull(),
  entityId: text("entity_id").notNull(),
  dataJson: text("data_json").notNull().default("{}"),
  createdAt,
});
