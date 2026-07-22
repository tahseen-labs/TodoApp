import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { RADIUS, SPACING, FONT_SIZES } from '../constants/theme';
import { useAppTheme } from '../hooks/useAppTheme';

interface BadgeProps {
  label: string;
  tone?: 'success' | 'warning' | 'neutral';
}

const Badge: React.FC<BadgeProps> = ({ label, tone = 'neutral' }) => {
  const { colors } = useAppTheme();

  const toneColor =
    tone === 'success' ? colors.success : tone === 'warning' ? colors.warning : colors.textSecondary;

  return (
    <View style={[styles.container, { backgroundColor: `${toneColor}22` }]}>
      <Text style={[styles.text, { color: toneColor }]}>{label}</Text>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: SPACING.sm,
    paddingVertical: 2,
    borderRadius: RADIUS.full,
    alignSelf: 'flex-start',
  },
  text: {
    fontSize: FONT_SIZES.xs,
    fontWeight: '600',
  },
});

export default Badge;
