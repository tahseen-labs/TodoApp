import React, { useEffect, useMemo, useState, useCallback } from 'react';
import {
  View,
  FlatList,
  StyleSheet,
  Pressable,
  Text,
  RefreshControl,
  ActivityIndicator,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { RootStackParamList, Todo, SortOption, FilterOption } from '../types/todo';
import { useTodoStore } from '../store/todoStore';
import { useDebounce } from '../hooks/useDebounce';
import { useAppTheme } from '../hooks/useAppTheme';
import { SPACING, RADIUS, FONT_SIZES } from '../constants/theme';
import Header from '../components/Header';
import Input from '../components/Input';
import TodoCard from '../components/TodoCard';
import EmptyState from '../components/EmptyState';
import Snackbar from '../components/Snackbar';

type Props = NativeStackScreenProps<RootStackParamList, 'Home'>;

const SORT_OPTIONS: { label: string; value: SortOption }[] = [
  { label: 'Newest', value: 'newest' },
  { label: 'Oldest', value: 'oldest' },
  { label: 'Completed', value: 'completed' },
  { label: 'Pending', value: 'pending' },
];

const FILTER_OPTIONS: { label: string; value: FilterOption }[] = [
  { label: 'All', value: 'all' },
  { label: 'Completed', value: 'completed' },
  { label: 'Pending', value: 'pending' },
];

const HomeScreen: React.FC<Props> = ({ navigation }) => {
  const insets = useSafeAreaInsets();
  const { colors, toggleTheme, mode } = useAppTheme();

  const {
    isLoading,
    loadTodos,
    getVisibleTodos,
    setSearchQuery,
    searchQuery,
    sortOption,
    setSortOption,
    filterOption,
    setFilterOption,
    toggleComplete,
    deleteTodo,
    undoDelete,
    lastDeleted,
    todos,
  } = useTodoStore();

  const [localQuery, setLocalQuery] = useState('');
  const debouncedQuery = useDebounce(localQuery, 250);
  const [refreshing, setRefreshing] = useState(false);
  const [snackbarVisible, setSnackbarVisible] = useState(false);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);

  useEffect(() => {
    loadTodos();
  }, [loadTodos]);

  useEffect(() => {
    setSearchQuery(debouncedQuery);
  }, [debouncedQuery, setSearchQuery]);

  const visibleTodos = useMemo(
    () => getVisibleTodos(),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [todos, searchQuery, sortOption, filterOption],
  );

  const handleRefresh = useCallback(async () => {
    setRefreshing(true);
    await loadTodos();
    setRefreshing(false);
  }, [loadTodos]);

  const handleDelete = useCallback(
    async (id: string) => {
      await deleteTodo(id);
      setSnackbarVisible(true);
    },
    [deleteTodo],
  );

  const handleLongPress = useCallback((id: string) => {
    setSelectedIds(prev =>
      prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id],
    );
  }, []);

  const handleCardPress = useCallback(
    (id: string) => {
      if (selectedIds.length > 0) {
        handleLongPress(id);
      }
    },
    [selectedIds, handleLongPress],
  );

  const renderItem = useCallback(
    ({ item }: { item: Todo }) => (
      <TodoCard
        todo={item}
        selected={selectedIds.includes(item.id)}
        onToggle={toggleComplete}
        onEdit={id => navigation.navigate('EditTodo', { todoId: id })}
        onDelete={handleDelete}
        onLongPress={handleLongPress}
        onPress={handleCardPress}
      />
    ),
    [selectedIds, toggleComplete, navigation, handleDelete, handleLongPress, handleCardPress],
  );

  if (isLoading) {
    return (
      <View style={[styles.centered, { backgroundColor: colors.background }]}>
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <Header
        title="My Todos"
        subtitle={`${todos.filter(t => !t.completed).length} pending`}
        rightIcon={mode === 'dark' ? '☀️' : '🌙'}
        onRightPress={toggleTheme}
      />

      <View style={styles.searchWrap}>
        <Input
          placeholder="Search todos..."
          value={localQuery}
          onChangeText={setLocalQuery}
          style={styles.searchInput}
        />
      </View>

      <View style={styles.chipsRow}>
        {FILTER_OPTIONS.map(opt => (
          <Pressable
            key={opt.value}
            onPress={() => setFilterOption(opt.value)}
            style={[
              styles.chip,
              {
                backgroundColor: filterOption === opt.value ? colors.primary : colors.card,
                borderColor: colors.border,
              },
            ]}
          >
            <Text
              style={{
                color: filterOption === opt.value ? '#FFFFFF' : colors.textSecondary,
                fontSize: FONT_SIZES.xs,
                fontWeight: '600',
              }}
            >
              {opt.label}
            </Text>
          </Pressable>
        ))}
      </View>

      <View style={styles.sortRow}>
        <Text style={[styles.sortLabel, { color: colors.textSecondary }]}>Sort by:</Text>
        {SORT_OPTIONS.map(opt => (
          <Pressable key={opt.value} onPress={() => setSortOption(opt.value)}>
            <Text
              style={[
                styles.sortOption,
                {
                  color: sortOption === opt.value ? colors.primary : colors.textSecondary,
                  fontWeight: sortOption === opt.value ? '700' : '400',
                },
              ]}
            >
              {opt.label}
            </Text>
          </Pressable>
        ))}
      </View>

      <FlatList
        data={visibleTodos}
        keyExtractor={item => item.id}
        renderItem={renderItem}
        contentContainerStyle={[
          styles.listContent,
          visibleTodos.length === 0 && styles.listContentEmpty,
        ]}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={handleRefresh} tintColor={colors.primary} />
        }
        ListEmptyComponent={
          <EmptyState
            title={searchQuery ? 'No matching todos' : 'No todos yet'}
            subtitle={
              searchQuery
                ? 'Try a different search term'
                : 'Tap the + button to add your first task'
            }
            emoji={searchQuery ? '🔍' : '📝'}
          />
        }
      />

      <Pressable
        onPress={() => navigation.navigate('AddTodo')}
        style={[
          styles.fab,
          { backgroundColor: colors.primary, bottom: insets.bottom + SPACING.lg },
        ]}
      >
        <Text style={styles.fabIcon}>+</Text>
      </Pressable>

      <Snackbar
        visible={snackbarVisible}
        message="Todo deleted"
        actionLabel="UNDO"
        onAction={undoDelete}
        onDismiss={() => setSnackbarVisible(false)}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  centered: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  searchWrap: {
    paddingHorizontal: SPACING.md,
  },
  searchInput: {
    marginBottom: 0,
  },
  chipsRow: {
    flexDirection: 'row',
    paddingHorizontal: SPACING.md,
    gap: SPACING.sm,
    marginTop: SPACING.xs,
  },
  chip: {
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.xs,
    borderRadius: RADIUS.full,
    borderWidth: 1,
  },
  sortRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: SPACING.md,
    marginTop: SPACING.sm,
    gap: SPACING.md,
  },
  sortLabel: {
    fontSize: FONT_SIZES.xs,
  },
  sortOption: {
    fontSize: FONT_SIZES.xs,
  },
  listContent: {
    paddingTop: SPACING.md,
    paddingBottom: SPACING.xl * 2,
  },
  listContentEmpty: {
    flexGrow: 1,
  },
  fab: {
    position: 'absolute',
    right: SPACING.lg,
    width: 56,
    height: 56,
    borderRadius: RADIUS.full,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.25,
    shadowRadius: 8,
    elevation: 6,
  },
  fabIcon: {
    color: '#FFFFFF',
    fontSize: 28,
    fontWeight: '400',
    marginTop: -2,
  },
});

export default HomeScreen;
