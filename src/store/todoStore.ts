import { create } from 'zustand';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Todo, SortOption, FilterOption } from '../types/todo';
import { STORAGE_KEY } from '../constants/theme';
import { nowIso } from '../utils/date';

interface TodoState {
  todos: Todo[];
  isLoading: boolean;
  isSaving: boolean;
  searchQuery: string;
  sortOption: SortOption;
  filterOption: FilterOption;
  lastDeleted: Todo | null;

  // actions
  loadTodos: () => Promise<void>;
  saveTodos: (todos: Todo[]) => Promise<void>;
  addTodo: (title: string, description: string) => Promise<void>;
  updateTodo: (id: string, updates: Partial<Pick<Todo, 'title' | 'description'>>) => Promise<void>;
  deleteTodo: (id: string) => Promise<void>;
  undoDelete: () => Promise<void>;
  toggleComplete: (id: string) => Promise<void>;
  clearCompleted: () => Promise<void>;
  setSearchQuery: (query: string) => void;
  setSortOption: (option: SortOption) => void;
  setFilterOption: (option: FilterOption) => void;
  getVisibleTodos: () => Todo[];
  getTodoById: (id: string) => Todo | undefined;
}

const generateId = (): string =>
  `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;

export const useTodoStore = create<TodoState>((set, get) => ({
  todos: [],
  isLoading: true,
  isSaving: false,
  searchQuery: '',
  sortOption: 'newest',
  filterOption: 'all',
  lastDeleted: null,

  loadTodos: async () => {
    set({ isLoading: true });
    try {
      const raw = await AsyncStorage.getItem(STORAGE_KEY);
      const parsed: Todo[] = raw ? JSON.parse(raw) : [];
      set({ todos: parsed, isLoading: false });
    } catch (error) {
      console.warn('Failed to load todos:', error);
      set({ todos: [], isLoading: false });
    }
  },

  saveTodos: async (todos: Todo[]) => {
    set({ isSaving: true });
    try {
      await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(todos));
    } catch (error) {
      console.warn('Failed to save todos:', error);
    } finally {
      set({ isSaving: false });
    }
  },

  addTodo: async (title: string, description: string) => {
    const newTodo: Todo = {
      id: generateId(),
      title: title.trim(),
      description: description.trim(),
      completed: false,
      createdAt: nowIso(),
    };
    const updated = [newTodo, ...get().todos];
    set({ todos: updated });
    await get().saveTodos(updated);
  },

  updateTodo: async (id, updates) => {
    const updated = get().todos.map(todo =>
      todo.id === id ? { ...todo, ...updates } : todo,
    );
    set({ todos: updated });
    await get().saveTodos(updated);
  },

  deleteTodo: async (id: string) => {
    const target = get().todos.find(t => t.id === id) ?? null;
    const updated = get().todos.filter(todo => todo.id !== id);
    set({ todos: updated, lastDeleted: target });
    await get().saveTodos(updated);
  },

  undoDelete: async () => {
    const { lastDeleted, todos } = get();
    if (!lastDeleted) return;
    const restored = [lastDeleted, ...todos].sort(
      (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
    );
    set({ todos: restored, lastDeleted: null });
    await get().saveTodos(restored);
  },

  toggleComplete: async (id: string) => {
    const updated = get().todos.map(todo =>
      todo.id === id ? { ...todo, completed: !todo.completed } : todo,
    );
    set({ todos: updated });
    await get().saveTodos(updated);
  },

  clearCompleted: async () => {
    const updated = get().todos.filter(todo => !todo.completed);
    set({ todos: updated });
    await get().saveTodos(updated);
  },

  setSearchQuery: (query: string) => set({ searchQuery: query }),
  setSortOption: (option: SortOption) => set({ sortOption: option }),
  setFilterOption: (option: FilterOption) => set({ filterOption: option }),

  getTodoById: (id: string) => get().todos.find(t => t.id === id),

  getVisibleTodos: () => {
    const { todos, searchQuery, sortOption, filterOption } = get();

    let result = [...todos];

    // filter
    if (filterOption === 'completed') {
      result = result.filter(t => t.completed);
    } else if (filterOption === 'pending') {
      result = result.filter(t => !t.completed);
    }

    // search
    if (searchQuery.trim()) {
      const q = searchQuery.trim().toLowerCase();
      result = result.filter(
        t =>
          t.title.toLowerCase().includes(q) ||
          t.description.toLowerCase().includes(q),
      );
    }

    // sort
    result.sort((a, b) => {
      switch (sortOption) {
        case 'newest':
          return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
        case 'oldest':
          return new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
        case 'completed':
          return Number(b.completed) - Number(a.completed);
        case 'pending':
          return Number(a.completed) - Number(b.completed);
        default:
          return 0;
      }
    });

    return result;
  },
}));
