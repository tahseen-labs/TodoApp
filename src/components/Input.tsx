import React, { forwardRef } from 'react';
import { View, Text, TextInput, StyleSheet, TextInputProps } from 'react-native';
import { RADIUS, SPACING, FONT_SIZES } from '../constants/theme';
import { useAppTheme } from '../hooks/useAppTheme';

interface InputProps extends TextInputProps {
  label?: string;
  error?: string;
  maxLength?: number;
  showCounter?: boolean;
}

const Input = forwardRef<TextInput, InputProps>(
  ({ label, error, maxLength, showCounter = false, value, style, ...rest }, ref) => {
    const { colors } = useAppTheme();

    return (
      <View style={styles.container}>
        {label ? (
          <Text style={[styles.label, { color: colors.text }]}>{label}</Text>
        ) : null}
        <TextInput
          ref={ref}
          value={value}
          maxLength={maxLength}
          placeholderTextColor={colors.textSecondary}
          style={[
            styles.input,
            {
              backgroundColor: colors.card,
              borderColor: error ? colors.danger : colors.border,
              color: colors.text,
            },
            style,
          ]}
          {...rest}
        />
        <View style={styles.footer}>
          <Text style={[styles.error, { color: colors.danger }]}>{error ?? ''}</Text>
          {showCounter && maxLength ? (
            <Text style={[styles.counter, { color: colors.textSecondary }]}>
              {(value?.length ?? 0)}/{maxLength}
            </Text>
          ) : null}
        </View>
      </View>
    );
  },
);

Input.displayName = 'Input';

const styles = StyleSheet.create({
  container: {
    marginBottom: SPACING.md,
  },
  label: {
    fontSize: FONT_SIZES.sm,
    fontWeight: '600',
    marginBottom: SPACING.xs,
  },
  input: {
    borderWidth: 1,
    borderRadius: RADIUS.md,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm + 4,
    fontSize: FONT_SIZES.md,
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: SPACING.xs / 2,
    minHeight: 16,
  },
  error: {
    fontSize: FONT_SIZES.xs,
    flex: 1,
  },
  counter: {
    fontSize: FONT_SIZES.xs,
  },
});

export default Input;
