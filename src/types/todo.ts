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

export type TodoRow = Omit<Todo, "isDone"> & {
  isDone: number;
};
