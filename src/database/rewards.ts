import * as SQLite from "expo-sqlite";
import { addTransaction } from "@/database/transactions";

type RewardOwner = {
  userId: number;
  userName: string;
};

const dbPromise = SQLite.openDatabaseAsync("level-me-up.db");

const createRewardsTable = async (db: SQLite.SQLiteDatabase) => {
  await db.execAsync(`
    CREATE TABLE IF NOT EXISTS rewards (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      userId INTEGER NOT NULL,
      userName TEXT NOT NULL,
      points REAL NOT NULL DEFAULT 0,
      updatedAt TEXT NOT NULL,
      UNIQUE (userId, userName)
    );
  `);
};

export const initializeRewardsDatabase = async () => {
  const db = await dbPromise;
  await createRewardsTable(db);
};

export const getRewardPoints = async (
  db: SQLite.SQLiteDatabase,
  owner: RewardOwner,
): Promise<number> => {
  const reward = await db.getFirstAsync<{ points: number }>(
    "SELECT points FROM rewards WHERE userId = ? AND userName = ?",
    owner.userId,
    owner.userName,
  );
  return reward?.points ?? 0;
};

export const getRewardPointsForUser = async (
  owner: RewardOwner,
): Promise<number> => {
  await initializeRewardsDatabase();
  const db = await dbPromise;
  return getRewardPoints(db, owner);
};

export const addRewardPoints = async (
  db: SQLite.SQLiteDatabase,
  owner: RewardOwner,
  points: number,
): Promise<number> => {
  if (!Number.isFinite(points) || points === 0) {
    throw new Error("Reward transactions must have a non-zero finite amount.");
  }

  const createdAt = new Date().toISOString();
  await db.runAsync(
    `INSERT INTO rewards (userId, userName, points, updatedAt)
     VALUES (?, ?, 0, ?)
     ON CONFLICT(userId, userName) DO NOTHING`,
    owner.userId,
    owner.userName,
    createdAt,
  );

  const reward = await db.getFirstAsync<{ id: number; points: number }>(
    "SELECT id, points FROM rewards WHERE userId = ? AND userName = ?",
    owner.userId,
    owner.userName,
  );
  if (!reward) throw new Error("Could not find the reward account.");

  const updatedReward = await db.runAsync(
    "UPDATE rewards SET points = points + ?, updatedAt = ? WHERE id = ?",
    points,
    createdAt,
    reward.id,
  );
  if (updatedReward.changes !== 1) {
    throw new Error("Failed to update the reward balance.");
  }

  await addTransaction(db, reward.id, points, createdAt);

  return reward.points + points;
};
