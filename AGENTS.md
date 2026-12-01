# Repository Instructions

- Keep changes focused and follow the existing TypeScript, React Native, and Expo patterns.
- When reading multiple values from one Zustand store, use one destructuring selector instead of separate subscriptions. For example:
  `const { nonNegotiables, goals } = useProfileStore((state) => state);`
- Keep database services responsible only for their own domain:
  - `database/profile.ts` owns profile data.
  - `database/todo.ts` owns todo data.
  - `database/rewards.ts` owns reward balances.
  - `database/transactions.ts` owns reward transactions.
- Keep each table's schema and SQL operations in its owning service. In particular, do not define or write to the `transactions` table from `rewards.ts`; call the transaction service instead.
- Cross-domain workflows should call the owning service's exported functions rather than querying or updating another domain's tables directly.
- These services currently share the `level-me-up.db` SQLite file. Keep their code and table ownership separate; do not create separate SQLite files unless explicitly requested.
- Store reward accounts in `rewards` with an auto-incrementing integer primary key and a unique `(userId, userName)` identity. Source `userId` from the profile record.
- Record every non-zero balance change in `transactions`, with `account` referencing the reward ID and a signed `transactionAmount`.
- Preserve existing user data when changing schemas unless the user explicitly requests a database reset; only then omit migrations.
- Keep multi-table operations transactional when they use the same SQLite connection.
