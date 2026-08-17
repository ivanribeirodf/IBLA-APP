import { ActivityIndicator, Pressable, StyleSheet, Text, type PressableProps } from "react-native";
import { colors, radii, spacing, typography } from "../theme";

export type ButtonVariant = "primary" | "secondary";

export interface ButtonProps extends Omit<PressableProps, "style"> {
  title: string;
  /**
   * "primary" = preenchido em verde, para a ação principal da tela.
   * "secondary" = outline, para ações secundárias.
   *
   * Por design, só "primary" é preenchido — "secondary" nunca é. Isso
   * garante que duas variantes preenchidas nunca apareçam juntas na mesma
   * tela: se toda ação secundária usa "secondary", só pode existir um botão
   * preenchido por vez (o "primary" daquela tela).
   */
  variant?: ButtonVariant;
  loading?: boolean;
}

export function Button({
  title,
  variant = "primary",
  loading = false,
  disabled,
  ...pressableProps
}: ButtonProps) {
  const isDisabled = disabled || loading;

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled: isDisabled }}
      disabled={isDisabled}
      style={({ pressed }) => [
        styles.base,
        variant === "primary" ? styles.primary : styles.secondary,
        isDisabled && styles.disabled,
        pressed && !isDisabled && styles.pressed,
      ]}
      {...pressableProps}
    >
      {loading ? (
        <ActivityIndicator
          color={variant === "primary" ? colors.background : colors.primary}
        />
      ) : (
        <Text
          style={[
            styles.label,
            variant === "primary" ? styles.primaryLabel : styles.secondaryLabel,
          ]}
        >
          {title}
        </Text>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    height: 48,
    borderRadius: radii.md,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: spacing.md,
  },
  primary: {
    backgroundColor: colors.primary,
  },
  secondary: {
    backgroundColor: "transparent",
    borderWidth: 1,
    borderColor: colors.primary,
  },
  disabled: {
    opacity: 0.5,
  },
  pressed: {
    opacity: 0.85,
  },
  label: {
    fontSize: typography.body.fontSize,
    fontWeight: typography.body.fontWeight,
  },
  primaryLabel: {
    color: colors.background,
    fontWeight: typography.title.fontWeight,
  },
  secondaryLabel: {
    color: colors.primary,
    fontWeight: typography.title.fontWeight,
  },
});
