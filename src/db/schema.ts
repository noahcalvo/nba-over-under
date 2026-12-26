import { sql } from "drizzle-orm";
import {
  boolean,
  check,
  foreignKey,
  index,
  integer,
  jsonb,
  pgTable,
  primaryKey,
  real,
  serial,
  smallint,
  text,
  timestamp,
  unique,
  uniqueIndex,
  uuid,
} from "drizzle-orm/pg-core";

const createdAt = () => timestamp("created_at", { withTimezone: true }).notNull().defaultNow();

export const leagues = pgTable(
  "leagues",
  {
    id: text("id").primaryKey(),
    name: text("name").notNull(),
    seasonLabel: text("season_label").notNull(),
    commissionerId: text("commissioner_id").notNull(),
    rounds: smallint("rounds").notNull(),
    /** The pick nobody could make when regular drafting ended early. Null unless it did. */
    blockedPick: smallint("blocked_pick"),
    draftStatus: text("draft_status", { enum: ["not_started", "live", "paused", "fades", "complete"] }).notNull(),
    /** teamId → line, frozen when the draft starts. */
    lines: jsonb("lines").$type<Record<string, number>>(),
    linesSource: text("lines_source"),
    linesAsOf: timestamp("lines_as_of", { withTimezone: true }),
    linesSeason: text("lines_season"),
    /** Teams whose frozen line the commissioner entered. */
    linesManual: jsonb("lines_manual").$type<string[]>(),
    /** Commissioner-entered lines before the draft starts (teamId → line). */
    lineOverrides: jsonb("line_overrides").$type<Record<string, number>>().notNull().default({}),
    version: integer("version").notNull().default(1),
    /** Set once when the commissioner deletes the league; never cleared. */
    archivedAt: timestamp("archived_at", { withTimezone: true }),
    createdAt: createdAt(),
  },
  (t) => [
    check(
      "leagues_draft_status_check",
      sql`${t.draftStatus} in ('not_started', 'live', 'paused', 'fades', 'complete')`,
    ),
    check("leagues_demo_reserved_check", sql`${t.id} <> 'demo'`),
  ],
);

export const managers = pgTable(
  "managers",
  {
    leagueId: text("league_id")
      .notNull()
      .references(() => leagues.id, { onDelete: "cascade" }),
    id: text("id").notNull(),
    seat: smallint("seat").notNull(),
    /** Null means an open seat. */
    displayName: text("display_name"),
  },
  (t) => [primaryKey({ name: "managers_pkey", columns: [t.leagueId, t.id] }), unique("managers_seat_unique").on(t.leagueId, t.seat)],
);

export const picks = pgTable(
  "picks",
  {
    leagueId: text("league_id").notNull(),
    pickNumber: smallint("pick_number").notNull(),
    managerId: text("manager_id").notNull(),
    teamId: text("team_id").notNull(),
    side: text("side", { enum: ["OVER", "UNDER"] }).notNull(),
    /** Voided when an early end cut its round short: kept for the draft history, never counted. */
    voided: boolean("voided").notNull().default(false),
    createdAt: createdAt(),
  },
  (t) => [
    primaryKey({ name: "picks_pkey", columns: [t.leagueId, t.pickNumber] }),
    unique("picks_side_unique").on(t.leagueId, t.teamId, t.side),
    unique("picks_manager_team_unique").on(t.leagueId, t.managerId, t.teamId),
    check("picks_side_check", sql`${t.side} in ('OVER', 'UNDER')`),
    foreignKey({
      name: "picks_manager_fk",
      columns: [t.leagueId, t.managerId],
      foreignColumns: [managers.leagueId, managers.id],
    }).onDelete("cascade"),
  ],
);

/** One fade per manager, locked once stored. Its target is another manager's pick (checked under the league lock). */
export const fades = pgTable(
  "fades",
  {
    leagueId: text("league_id").notNull(),
    managerId: text("manager_id").notNull(),
    targetPickNumber: smallint("target_pick_number").notNull(),
    createdAt: createdAt(),
  },
  (t) => [
    primaryKey({ name: "fades_pkey", columns: [t.leagueId, t.managerId] }),
    foreignKey({
      name: "fades_manager_fk",
      columns: [t.leagueId, t.managerId],
      foreignColumns: [managers.leagueId, managers.id],
    }).onDelete("cascade"),
    foreignKey({
      name: "fades_target_fk",
      columns: [t.leagueId, t.targetPickNumber],
      foreignColumns: [picks.leagueId, picks.pickNumber],
    }).onDelete("cascade"),
  ],
);

export const accessLinks = pgTable(
  "access_links",
  {
    id: text("id").primaryKey(),
    leagueId: text("league_id")
      .notNull()
      .references(() => leagues.id, { onDelete: "cascade" }),
    /** Null only for a league invite. */
    managerId: text("manager_id"),
    kind: text("kind", { enum: ["league_invite", "seat_invite", "personal"] }).notNull(),
    createdAt: createdAt(),
    expiresAt: timestamp("expires_at", { withTimezone: true }),
    usedAt: timestamp("used_at", { withTimezone: true }),
    revokedAt: timestamp("revoked_at", { withTimezone: true }),
  },
  (t) => [
    check("access_links_kind_check", sql`${t.kind} in ('league_invite', 'seat_invite', 'personal')`),
    check("access_links_seat_check", sql`(${t.kind} = 'league_invite') = (${t.managerId} is null)`),
    foreignKey({
      name: "access_links_manager_fk",
      columns: [t.leagueId, t.managerId],
      foreignColumns: [managers.leagueId, managers.id],
    }).onDelete("cascade"),
    uniqueIndex("access_links_one_league_invite")
      .on(t.leagueId)
      .where(sql`${t.kind} = 'league_invite' and ${t.revokedAt} is null`),
    uniqueIndex("access_links_one_seat_link")
      .on(t.leagueId, t.managerId, t.kind)
      .where(sql`${t.kind} <> 'league_invite' and ${t.usedAt} is null and ${t.revokedAt} is null`),
  ],
);

export const sessions = pgTable("sessions", {
  id: uuid("id").primaryKey().defaultRandom(),
  /** Hex SHA-256 of the cookie token. The token itself is never stored. */
  tokenHash: text("token_hash").notNull().unique("sessions_token_hash_unique"),
  createdAt: createdAt(),
  lastSeenAt: timestamp("last_seen_at", { withTimezone: true }).notNull().defaultNow(),
  expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(),
});

export const sessionSeats = pgTable(
  "session_seats",
  {
    sessionId: uuid("session_id")
      .notNull()
      .references(() => sessions.id, { onDelete: "cascade" }),
    leagueId: text("league_id").notNull(),
    managerId: text("manager_id").notNull(),
    createdAt: createdAt(),
  },
  (t) => [
    primaryKey({ name: "session_seats_pkey", columns: [t.sessionId, t.leagueId] }),
    foreignKey({
      name: "session_seats_manager_fk",
      columns: [t.leagueId, t.managerId],
      foreignColumns: [managers.leagueId, managers.id],
    }).onDelete("cascade"),
    index("session_seats_by_seat").on(t.leagueId, t.managerId),
  ],
);

// Accounts. Table shapes follow Better Auth's core schema (ids are generated by Better Auth, so none has a default).

export const users = pgTable("users", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  email: text("email").notNull().unique("users_email_unique"),
  emailVerified: boolean("email_verified").notNull().default(false),
  image: text("image"),
  /** A team id, or null for the default look. Declared to Better Auth as a field clients can't write. */
  favoriteTeam: text("favorite_team"),
  createdAt: createdAt(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});

export const authSessions = pgTable(
  "auth_sessions",
  {
    id: text("id").primaryKey(),
    expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(),
    token: text("token").notNull().unique("auth_sessions_token_unique"),
    createdAt: createdAt(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
    ipAddress: text("ip_address"),
    userAgent: text("user_agent"),
    userId: text("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
  },
  (t) => [index("auth_sessions_by_user").on(t.userId)],
);

export const authAccounts = pgTable(
  "auth_accounts",
  {
    id: text("id").primaryKey(),
    accountId: text("account_id").notNull(),
    providerId: text("provider_id").notNull(),
    userId: text("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    accessToken: text("access_token"),
    refreshToken: text("refresh_token"),
    idToken: text("id_token"),
    accessTokenExpiresAt: timestamp("access_token_expires_at", { withTimezone: true }),
    refreshTokenExpiresAt: timestamp("refresh_token_expires_at", { withTimezone: true }),
    scope: text("scope"),
    password: text("password"),
    createdAt: createdAt(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [
    unique("auth_accounts_provider_unique").on(t.providerId, t.accountId),
    index("auth_accounts_by_user").on(t.userId),
  ],
);

export const authVerifications = pgTable(
  "auth_verifications",
  {
    id: text("id").primaryKey(),
    identifier: text("identifier").notNull(),
    value: text("value").notNull(),
    expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(),
    createdAt: createdAt(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [index("auth_verifications_by_identifier").on(t.identifier)],
);

/** The seat an account holds in a league: at most one per league, and one account per seat. */
export const userSeats = pgTable(
  "user_seats",
  {
    userId: text("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    leagueId: text("league_id").notNull(),
    managerId: text("manager_id").notNull(),
    createdAt: createdAt(),
  },
  (t) => [
    primaryKey({ name: "user_seats_pkey", columns: [t.userId, t.leagueId] }),
    unique("user_seats_seat_unique").on(t.leagueId, t.managerId),
    foreignKey({
      name: "user_seats_manager_fk",
      columns: [t.leagueId, t.managerId],
      foreignColumns: [managers.leagueId, managers.id],
    }).onDelete("cascade"),
  ],
);

/** Regular-season records by season (end year: 2027 for 2026–27) and team. Shared by every league in the season. */
export const teamRecords = pgTable(
  "team_records",
  {
    season: smallint("season").notNull(),
    teamId: text("team_id").notNull(),
    wins: smallint("wins").notNull(),
    losses: smallint("losses").notNull(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [
    primaryKey({ name: "team_records_pkey", columns: [t.season, t.teamId] }),
    check("team_records_wins_check", sql`${t.wins} >= 0`),
    check("team_records_losses_check", sql`${t.losses} >= 0`),
    check("team_records_games_check", sql`${t.wins} + ${t.losses} <= 82`),
  ],
);

/** Each team's completed games by season, for points over time. Written after the records (`refreshSeasonResults`). */
export const teamResults = pgTable(
  "team_results",
  {
    season: smallint("season").notNull(),
    teamId: text("team_id").notNull(),
    /** `encodeResults`: each game's Central day and W/L, in game order. */
    games: text("games").notNull(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [primaryKey({ name: "team_results_pkey", columns: [t.season, t.teamId] })],
);

/** One row per season: the last successful refresh, and the last attempt with its error. Locked during a refresh. */
export const recordRefreshes = pgTable("record_refreshes", {
  season: smallint("season").primaryKey(),
  source: text("source").notNull(),
  succeededAt: timestamp("succeeded_at", { withTimezone: true }),
  attemptedAt: timestamp("attempted_at", { withTimezone: true }).notNull(),
  /** Why the last attempt failed; null when it succeeded. */
  error: text("error"),
});

/** One row per challenge season: the schedule-derived deadline and, once locked, the shared frozen lines. */
export const challengeSeasons = pgTable(
  "challenge_seasons",
  {
    /** End year: 2027 for 2026–27. */
    season: smallint("season").primaryKey(),
    openingTipoff: timestamp("opening_tipoff", { withTimezone: true }),
    /** [awayId, homeId] of the opening game, display only. */
    openingTeams: jsonb("opening_teams").$type<[string | null, string | null]>(),
    deadline: timestamp("deadline", { withTimezone: true }),
    scheduleCheckedAt: timestamp("schedule_checked_at", { withTimezone: true }),
    scheduleError: text("schedule_error"),
    lockedAt: timestamp("locked_at", { withTimezone: true }),
    frozenLines: jsonb("frozen_lines").$type<Record<string, number>>(),
    frozenLineTimes: jsonb("frozen_line_times").$type<Record<string, string>>(),
    frozenMissing: jsonb("frozen_missing").$type<string[]>(),
    frozenSource: text("frozen_source"),
  },
  (t) => [
    check(
      "challenge_seasons_freeze_check",
      sql`${t.lockedAt} is null or (${t.frozenLines} is not null and ${t.frozenLineTimes} is not null and ${t.frozenMissing} is not null and ${t.frozenSource} is not null)`,
    ),
  ],
);

/** Every distinct FanDuel read the challenge saw, so the freeze only ever uses lines observed before the deadline. */
export const challengeLineSnapshots = pgTable(
  "challenge_line_snapshots",
  {
    id: serial("id").primaryKey(),
    season: smallint("season").notNull(),
    source: text("source").notNull(),
    /** When the read that first saw these values happened (LineSet.asOf). */
    observedAt: timestamp("observed_at", { withTimezone: true }).notNull(),
    /** The latest read with identical values. */
    confirmedAt: timestamp("confirmed_at", { withTimezone: true }).notNull(),
    lines: jsonb("lines").$type<Record<string, number>>().notNull(),
  },
  (t) => [uniqueIndex("challenge_line_snapshots_observed").on(t.season, t.observedAt)],
);

/** One official entry per session per season. The id is public; the owner's session never leaves the server. */
export const challengeEntries = pgTable(
  "challenge_entries",
  {
    id: text("id").primaryKey(),
    season: smallint("season")
      .notNull()
      .references(() => challengeSeasons.season),
    /** Null once the owning session is gone: the entry still counts but nobody can edit it. */
    ownerSessionId: uuid("owner_session_id").references(() => sessions.id, { onDelete: "set null" }),
    /** The owning account; null for an entry saved by a browser session before accounts, or once the account is gone. */
    ownerUserId: text("owner_user_id").references(() => users.id, { onDelete: "set null" }),
    displayName: text("display_name").notNull(),
    createdAt: createdAt(),
    savedAt: timestamp("saved_at", { withTimezone: true }).notNull(),
  },
  (t) => [
    unique("challenge_entries_owner_unique").on(t.season, t.ownerSessionId),
    unique("challenge_entries_user_unique").on(t.season, t.ownerUserId),
    index("challenge_entries_by_season").on(t.season),
  ],
);

/** An entry's side for one team, with the FanDuel line when that side was saved. Scores are never stored. */
export const challengePicks = pgTable(
  "challenge_picks",
  {
    entryId: text("entry_id")
      .notNull()
      .references(() => challengeEntries.id, { onDelete: "cascade" }),
    teamId: text("team_id").notNull(),
    side: text("side", { enum: ["OVER", "UNDER"] }).notNull(),
    lineAtPick: real("line_at_pick"),
    pickedAt: timestamp("picked_at", { withTimezone: true }).notNull(),
  },
  (t) => [
    primaryKey({ name: "challenge_picks_pkey", columns: [t.entryId, t.teamId] }),
    check("challenge_picks_side_check", sql`${t.side} in ('OVER', 'UNDER')`),
  ],
);
