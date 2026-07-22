import React, { useEffect, useRef } from 'react';
import { Text, StyleSheet, Pressable, Animated, Easing } from 'react-native';
import { RADIUS, SPACING, FONT_SIZES } from '../constants/theme';

interface SnackbarProps {
  visible: boolean;
  message: string;
  actionLabel?: string;
  onAction?: () => void;
  onDismiss: () => void;
  durationMs?: number;
}

const Snackbar: React.FC<SnackbarProps> = ({
  visible,
  message,
  actionLabel = 'UNDO',
  onAction,
  onDismiss,
  durationMs = 3000,
}) => {
  const translateY = useRef(new Animated.Value(100)).current;

  useEffect(() => {
    if (visible) {
      Animated.timing(translateY, {
        toValue: 0,
        duration: 220,
        easing: Easing.out(Easing.quad),
        useNativeDriver: true,
      }).start();

      const timer = setTimeout(() => {
        Animated.timing(translateY, {
          toValue: 100,
          duration: 200,
          useNativeDriver: true,
        }).start(() => onDismiss());
      }, durationMs);

      return () => clearTimeout(timer);
    }
    return undefined;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [visible]);

  if (!visible) return null;

  return (
    <Animated.View style={[styles.container, { transform: [{ translateY }] }]}>
      <Text style={styles.message} numberOfLines={1}>
        {message}
      </Text>
      {onAction ? (
        <Pressable
          onPress={() => {
            onAction();
            onDismiss();
          }}
          hitSlop={10}
        >
          <Text style={styles.action}>{actionLabel}</Text>
        </Pressable>
      ) : null}
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    left: SPACING.md,
    right: SPACING.md,
    bottom: SPACING.lg,
    backgroundColor: '#1E293B',
    borderRadius: RADIUS.md,
    paddingVertical: SPACING.sm + 4,
    paddingHorizontal: SPACING.md,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 6,
  },
  message: {
    color: '#F8FAFC',
    fontSize: FONT_SIZES.sm,
    flex: 1,
    marginRight: SPACING.md,
  },
  action: {
    color: '#3B82F6',
    fontSize: FONT_SIZES.sm,
    fontWeight: '700',
  },
});

export default Snackbar;
