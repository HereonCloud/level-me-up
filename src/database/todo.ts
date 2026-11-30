import * as SQLite from "expo-sqlite";
import { getProfileIdentity } from "@/database/profile";
import { addRewardPoints, getRewardPoints } from "@/database/rewards";

export type TodoType = "nonNegotiable" | "goals" | "generated";

export type Todo = {
  id: number;
  creationDate: string;
  description: string;
  reward: number;
  penalty: number;
  type: TodoType;
  isDone: boolean;
  expirationDate: string;
};

export type NewTodo = Pick<
  Todo,
  "description" | "reward" | "penalty" | "type" | "expirationDate"
> & {
  creationDate?: string;
};

type TodoRow = Omit<Todo, "isDone"> & {
  isDone: number;
};

const dbPromise = SQLite.openDatabaseAsync("level-me-up.db");

export const initializeTodoDatabase = async () => {
  const db = await dbPromise;
  await db.execAsync(`
    CREATE TABLE IF NOT EXISTS todos (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      creationDate TEXT NOT NULL,
      description TEXT NOT NULL,
      reward REAL NOT NULL,
      penalty REAL NOT NULL,
      type TEXT NOT NULL CHECK (type IN ('nonNegotiable', 'goals', 'generated')),
      isDone INTEGER NOT NULL DEFAULT 0 CHECK (isDone IN (0, 1)),
      expirationDate TEXT NOT NULL
    );
  `);
};

const getLocalDayBounds = (date: string) => {
  const [year, month, day] = date.split("-").map(Number);
  const start = new Date(year, month - 1, day);
  const end = new Date(start);
  end.setHours(23, 59, 59, 999);
  return { start: start.toISOString(), end: end.toISOString() };
};

export const addTodo = async (todo: NewTodo) => {
  await addTodos([todo]);
};

export const addTodos = async (todos: readonly NewTodo[]) => {
  if (todos.length === 0) return;

  await initializeTodoDatabase();
  const db = await dbPromise;
  await db.withTransactionAsync(async () => {
    for (const todo of todos) {
      await db.runAsync(
        `INSERT INTO todos
          (creationDate, description, reward, penalty, type, isDone, expirationDate)
         VALUES (?, ?, ?, ?, ?, 0, ?)`,
        todo.creationDate ?? new Date().toISOString(),
        todo.description,
        todo.reward,
        todo.penalty,
        todo.type,
        todo.expirationDate,
      );
    }
  });
};

export const hasTodosForDate = async (date: string): Promise<boolean> => {
  await initializeTodoDatabase();
  const db = await dbPromise;
  const bounds = getLocalDayBounds(date);
  const todo = await db.getFirstAsync<{ id: number }>(
    `SELECT id FROM todos
     WHERE creationDate BETWEEN ? AND ?
     LIMIT 1`,
    bounds.start,
    bounds.end,
  );
  return todo !== null;
};

export const saveDailyTodosIfMissing = async (
  date: string,
  todos: readonly NewTodo[],
): Promise<boolean> => {
  if (todos.length === 0) {
    throw new Error("Cannot save an empty daily todo list.");
  }

  await initializeTodoDatabase();
  const db = await dbPromise;
  const bounds = getLocalDayBounds(date);
  const createdAt = new Date().toISOString();
  let saved = false;

  await db.withTransactionAsync(async () => {
    const existingTodo = await db.getFirstAsync<{ id: number }>(
      `SELECT id FROM todos
       WHERE creationDate BETWEEN ? AND ?
       LIMIT 1`,
      bounds.start,
      bounds.end,
    );
    if (existingTodo) return;

    for (const todo of todos) {
      await db.runAsync(
        `INSERT INTO todos
          (creationDate, description, reward, penalty, type, isDone, expirationDate)
         VALUES (?, ?, ?, ?, ?, 0, ?)`,
        createdAt,
        todo.description,
        todo.reward,
        todo.penalty,
        todo.type,
        todo.expirationDate,
      );
    }

    saved = true;
  });

  return saved;
};

// Gets the to do list from database which  area open
export const getOpenTodos = async (now: Date = new Date()): Promise<Todo[]> => {
  const db = await dbPromise;
  const rows = await db.getAllAsync<TodoRow>(
    `SELECT id, creationDate, description, reward, penalty, type, isDone, expirationDate
     FROM todos
     WHERE isDone = 0 AND expirationDate >= ?
     ORDER BY CASE type
       WHEN 'nonNegotiable' THEN 0
       WHEN 'goals' THEN 1
       ELSE 2
     END, id`,
    now.toISOString(),
  );

  return rows.map((row) => ({ ...row, isDone: row.isDone === 1 }));
};

// Complete and awards points
export const completeTodoAndAwardPoints = async (
  id: number,
): Promise<number> => {
  const db = await dbPromise;
  await db.execAsync("PRAGMA foreign_keys = ON");
  let rewardPoints: number | null = null;

  await db.withTransactionAsync(async () => {
    const todo = await db.getFirstAsync<{ reward: number; isDone: number }>(
      "SELECT reward, isDone FROM todos WHERE id = ?",
      id,
    );
    if (!todo) throw new Error(`Quest ${id} was not found.`);

    const profileIdentity = await getProfileIdentity(db);
    const currentRewardPoints = await getRewardPoints(db, profileIdentity);

    if (todo.isDone === 1) {
      rewardPoints = currentRewardPoints;
      return;
    }

    const todoUpdate = await db.runAsync(
      "UPDATE todos SET isDone = 1 WHERE id = ? AND isDone = 0",
      id,
    );
    if (todoUpdate.changes !== 1) {
      rewardPoints = currentRewardPoints;
      return;
    }

    rewardPoints = await addRewardPoints(db, profileIdentity, todo.reward);
  });

  if (rewardPoints === null) {
    throw new Error("Could not complete the quest.");
  }
  return rewardPoints;
};
