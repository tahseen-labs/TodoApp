import React, { useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Pressable,
  Animated,
  PanResponder,
} from 'react-native';
import { Todo } from '../types/todo';
import { RADIUS, SPACING, FONT_SIZES } from '../constants/theme';
import { useAppTheme } from '../hooks/useAppTheme';
import { formatRelativeDate } from '../utils/date';
import Badge from './Badge';

interface TodoCardProps {
  todo: Todo;
  selected?: boolean;
  onToggle: (id: string) => void;
  onEdit: (id: string) => void;
  onDelete: (id: string) => void;
  onLongPress?: (id: string) => void;
  onPress?: (id: string) => void;
}

const SWIPE_THRESHOLD = -80;
const MAX_SWIPE = -100;

const TodoCard: React.FC<TodoCardProps> = ({
  todo,
  selected = false,
  onToggle,
  onEdit,
  onDelete,
  onLongPress,
  onPress,
}) => {
  const { colors } = useAppTheme();
  const checkScale = useRef(new Animated.Value(todo.completed ? 1 : 0)).current;
  const cardOpacity = useRef(new Animated.Value(0)).current;
  const cardTranslateY = useRef(new Animated.Value(8)).current;
  const swipeX = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(cardOpacity, {
        toValue: 1,
        duration: 250,
        useNativeDriver: true,
      }),
      Animated.timing(cardTranslateY, {
        toValue: 0,
        duration: 250,
        useNativeDriver: true,
      }),
    ]).start();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    Animated.spring(checkScale, {
      toValue: todo.completed ? 1 : 0,
      friction: 6,
      tension: 80,
      useNativeDriver: true,
    }).start();
  }, [todo.completed, checkScale]);

  const panResponder = useRef(
    PanResponder.create({
      onMoveShouldSetPanResponder: (_, gesture) =>
        Math.abs(gesture.dx) > 8 && Math.abs(gesture.dx) > Math.abs(gesture.dy),
      onPanResponderMove: (_, gesture) => {
        const next = Math.max(MAX_SWIPE, Math.min(0, gesture.dx));
        swipeX.setValue(next);
      },
      onPanResponderRelease: (_, gesture) => {
        if (gesture.dx < SWIPE_THRESHOLD) {
          Animated.timing(swipeX, {
            toValue: MAX_SWIPE,
            duration: 150,
            useNativeDriver: true,
          }).start(() => onDelete(todo.id));
        } else {
          Animated.spring(swipeX, {
            toValue: 0,
            useNativeDriver: true,
          }).start();
        }
      },
    }),
  ).current;

  return (
    <View style={styles.wrapper}>
      <View style={[styles.deleteAction, { backgroundColor: colors.danger }]}>
        <Pressable
          onPress={() => onDelete(todo.id)}
          style={styles.deleteActionInner}
        >
          <Text style={styles.deleteActionText}>Delete</Text>
        </Pressable>
      </View>

      <Animated.View
        {...panResponder.panHandlers}
        style={[
          styles.card,
          {
            backgroundColor: selected ? `${colors.primary}1A` : colors.card,
            borderColor: selected ? colors.primary : 'transparent',
            opacity: cardOpacity,
            transform: [{ translateY: cardTranslateY }, { translateX: swipeX }],
          },
        ]}
      >
        <Pressable
          onPress={() => onPress?.(todo.id)}
          onLongPress={() => onLongPress?.(todo.id)}
          style={styles.row}
        >
          <Pressable
            onPress={() => onToggle(todo.id)}
            hitSlop={10}
            style={[
              styles.checkbox,
              { borderColor: todo.completed ? colors.success : colors.border },
            ]}
          >
            <Animated.View
              style={[
                styles.checkboxFill,
                {
                  backgroundColor: colors.success,
                  opacity: checkScale,
                  transform: [{ scale: checkScale }],
                },
              ]}
            />
          </Pressable>

          <View style={styles.content}>
            <Text
              numberOfLines={1}
              style={[
                styles.title,
                {
                  color: colors.text,
                  textDecorationLine: todo.completed ? 'line-through' : 'none',
                },
              ]}
            >
              {todo.title}
            </Text>
            {todo.description ? (
              <Text
                numberOfLines={2}
                style={[styles.description, { color: colors.textSecondary }]}
              >
                {todo.description}
              </Text>
            ) : null}
            <View style={styles.metaRow}>
              <Text style={[styles.date, { color: colors.textSecondary }]}>
                {formatRelativeDate(todo.createdAt)}
              </Text>
              <Badge
                label={todo.completed ? 'Completed' : 'Pending'}
                tone={todo.completed ? 'success' : 'warning'}
              />
            </View>
          </View>

          <Pressable
            onPress={() => onEdit(todo.id)}
            hitSlop={10}
            style={styles.editButton}
          >
            <Text style={{ color: colors.primary, fontWeight: '600' }}>
              Edit
            </Text>
          </Pressable>
        </Pressable>
      </Animated.View>
    </View>
  );
};

const styles = StyleSheet.create({
  wrapper: {
    marginBottom: SPACING.md,
    marginHorizontal: SPACING.md,
  },
  card: {
    borderRadius: RADIUS.lg,
    borderWidth: 1.5,
    backgroundColor: '#fff',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 6,
    elevation: 2,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    padding: SPACING.md,
  },
  checkbox: {
    width: 24,
    height: 24,
    borderRadius: RADIUS.full,
    borderWidth: 2,
    marginRight: SPACING.md,
    marginTop: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkboxFill: {
    width: 14,
    height: 14,
    borderRadius: RADIUS.full,
  },
  content: {
    flex: 1,
  },
  title: {
    fontSize: FONT_SIZES.md,
    fontWeight: '600',
  },
  description: {
    fontSize: FONT_SIZES.sm,
    marginTop: 2,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: SPACING.sm,
  },
  date: {
    fontSize: FONT_SIZES.xs,
  },
  editButton: {
    paddingHorizontal: SPACING.sm,
    paddingVertical: 4,
    marginLeft: SPACING.sm,
  },
  deleteAction: {
    position: 'absolute',
    right: 0,
    top: 0,
    bottom: 0,
    width: 100,
    borderRadius: RADIUS.lg,
    overflow: 'hidden',
  },
  deleteActionInner: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  deleteActionText: {
    color: '#FFFFFF',
    fontWeight: '600',
  },
});

export default TodoCard;
