import React from 'react';
import {
  Pressable,
  Text,
  StyleSheet,
  ActivityIndicator,
  ViewStyle,
  StyleProp,
} from 'react-native';
import { RADIUS, SPACING, FONT_SIZES } from '../constants/theme';
import { useAppTheme } from '../hooks/useAppTheme';

type Variant = 'primary' | 'secondary' | 'danger' | 'ghost';

interface CustomButtonProps {
  label: string;
  onPress: () => void;
  variant?: Variant;
  disabled?: boolean;
  loading?: boolean;
  style?: StyleProp<ViewStyle>;
  testID?: string;
}

const CustomButton: React.FC<CustomButtonProps> = ({
  label,
  onPress,
  variant = 'primary',
  disabled = false,
  loading = false,
  style,
  testID,
}) => {
  const { colors } = useAppTheme();

  const backgroundFor: Record<Variant, string> = {
    primary: colors.primary,
    secondary: colors.card,
    danger: colors.danger,
    ghost: 'transparent',
  };

  const textColorFor: Record<Variant, string> = {
    primary: '#FFFFFF',
    secondary: colors.primary,
    danger: '#FFFFFF',
    ghost: colors.primary,
  };

  const borderFor: Record<Variant, string> = {
    primary: colors.primary,
    secondary: colors.border,
    danger: colors.danger,
    ghost: 'transparent',
  };

  return (
    <Pressable
      testID={testID}
      onPress={onPress}
      disabled={disabled || loading}
      style={({ pressed }) => [
        styles.base,
        {
          backgroundColor: backgroundFor[variant],
          borderColor: borderFor[variant],
          opacity: disabled ? 0.5 : pressed ? 0.85 : 1,
        },
        style,
      ]}
    >
      {loading ? (
        <ActivityIndicator color={textColorFor[variant]} />
      ) : (
        <Text style={[styles.label, { color: textColorFor[variant] }]}>{label}</Text>
      )}
    </Pressable>
  );
};

const styles = StyleSheet.create({
  base: {
    borderRadius: RADIUS.md,
    borderWidth: 1,
    paddingVertical: SPACING.md,
    paddingHorizontal: SPACING.lg,
    alignItems: 'center',
    justifyContent: 'center',
  },
  label: {
    fontSize: FONT_SIZES.md,
    fontWeight: '600',
  },
});

export default CustomButton;
