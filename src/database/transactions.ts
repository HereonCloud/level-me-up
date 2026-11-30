import * as SQLite from "expo-sqlite";

const dbPromise = SQLite.openDatabaseAsync("level-me-up.db");

export const initializeTransactionsDatabase = async () => {
  const db = await dbPromise;
  await db.execAsync(`
    PRAGMA foreign_keys = ON;
    CREATE TABLE IF NOT EXISTS transactions (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      account INTEGER NOT NULL,
      transactionAmount REAL NOT NULL CHECK (transactionAmount != 0),
      createdAt TEXT NOT NULL,
      FOREIGN KEY (account) REFERENCES rewards(id)
    );
  `);
};

export const addTransaction = async (
  db: SQLite.SQLiteDatabase,
  account: number,
  transactionAmount: number,
  createdAt: string,
) => {
  await db.runAsync(
    `INSERT INTO transactions (account, transactionAmount, createdAt)
     VALUES (?, ?, ?)`,
    account,
    transactionAmount,
    createdAt,
  );
};
