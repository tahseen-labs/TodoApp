export interface Todo {
  id: string;
  title: string;
  description: string;
  completed: boolean;
  createdAt: string;
}

export type SortOption = 'newest' | 'oldest' | 'completed' | 'pending';

export type FilterOption = 'all' | 'completed' | 'pending';

export type RootStackParamList = {
  Home: undefined;
  AddTodo: undefined;
  EditTodo: { todoId: string };
};
