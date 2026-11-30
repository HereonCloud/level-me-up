import * as SQLite from "expo-sqlite";

export type GeneratedProfile = {
  name: string;
  goals: string[];
  wants: string[];
  nonNegotiables: string[];
};

export type SavedProfile = GeneratedProfile & {
  id: number;
};

type StoredProfile = Omit<
  SavedProfile,
  "goals" | "wants" | "nonNegotiables"
> & {
  goals: string;
  wants: string;
  nonNegotiables: string;
};

const dbPromise = SQLite.openDatabaseAsync("level-me-up.db");

const parseStringArray = (value: string, field: string): string[] => {
  const parsed: unknown = JSON.parse(value);
  if (!Array.isArray(parsed) || !parsed.every((item) => typeof item === "string")) {
    throw new Error(`Saved profile field "${field}" is invalid.`);
  }
  return parsed;
};

export const initializeProfileDatabase = async () => {
  const db = await dbPromise;
  await db.execAsync(`
    PRAGMA journal_mode = WAL;
    CREATE TABLE IF NOT EXISTS profile (
      id INTEGER PRIMARY KEY CHECK (id = 1),
      name TEXT NOT NULL,
      goals TEXT NOT NULL,
      wants TEXT NOT NULL,
      nonNegotiables TEXT NOT NULL,
      updatedAt TEXT NOT NULL
    );
  `);

};

export const getProfile = async (): Promise<SavedProfile | null> => {
  await initializeProfileDatabase();
  const db = await dbPromise;
  const storedProfile = await db.getFirstAsync<StoredProfile>(
    `SELECT id, name, goals, wants, nonNegotiables
     FROM profile
     WHERE id = 1`,
  );

  if (!storedProfile) return null;

  return {
    ...storedProfile,
    goals: parseStringArray(storedProfile.goals, "goals"),
    wants: parseStringArray(storedProfile.wants, "wants"),
    nonNegotiables: parseStringArray(
      storedProfile.nonNegotiables,
      "nonNegotiables",
    ),
  };
};

export const saveProfile = async (profile: GeneratedProfile) => {
  await initializeProfileDatabase();
  const db = await dbPromise;
  await db.runAsync(
    `INSERT INTO profile (id, name, goals, wants, nonNegotiables, updatedAt)
     VALUES (1, ?, ?, ?, ?, ?)
     ON CONFLICT(id) DO UPDATE SET
       name = excluded.name,
       goals = excluded.goals,
       wants = excluded.wants,
       nonNegotiables = excluded.nonNegotiables,
       updatedAt = excluded.updatedAt`,
    profile.name,
    JSON.stringify(profile.goals),
    JSON.stringify(profile.wants),
    JSON.stringify(profile.nonNegotiables),
    new Date().toISOString(),
  );
};

export const getProfileIdentity = async (
  db: SQLite.SQLiteDatabase,
): Promise<{ userId: number; userName: string }> => {
  const profile = await db.getFirstAsync<{ id: number; name: string }>(
    "SELECT id, name FROM profile WHERE id = 1",
  );
  if (!profile) throw new Error("Cannot award points without a profile.");
  return { userId: profile.id, userName: profile.name };
};
