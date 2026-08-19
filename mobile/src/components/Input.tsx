import { Ionicons } from "@expo/vector-icons";
import { useState } from "react";
import { StyleSheet, Text, TextInput, View, type TextInputProps } from "react-native";
import { colors, radii, spacing, typography } from "../theme";

/** Tipos de campo suportados — cada um já vem com o ícone certo por padrão. */
export type InputFieldType =
  | "name"
  | "email"
  | "password"
  | "phone"
  | "location"
  | "search"
  | "date"
  | "currency"
  | "text";

const iconByFieldType: Record<InputFieldType, keyof typeof Ionicons.glyphMap> = {
  name: "person-outline",
  email: "mail-outline",
  password: "lock-closed-outline",
  phone: "call-outline",
  location: "location-outline",
  search: "search-outline",
  date: "calendar-outline",
  currency: "cash-outline",
  text: "create-outline",
};

export interface InputProps extends Omit<TextInputProps, "style"> {
  label?: string;
  /** Define o ícone à esquerda automaticamente. Pode ser sobrescrito por `icon`. */
  fieldType?: InputFieldType;
  /** Sobrescreve o ícone inferido por `fieldType`. */
  icon?: keyof typeof Ionicons.glyphMap;
  /** Mensagem de erro exibida abaixo do campo (também destaca a borda). */
  error?: string;
}

export function Input({
  label,
  fieldType = "text",
  icon,
  error,
  secureTextEntry,
  multiline,
  ...textInputProps
}: InputProps) {
  const [isPasswordVisible, setIsPasswordVisible] = useState(false);
  const isPasswordField = fieldType === "password";
  const resolvedIcon = icon ?? iconByFieldType[fieldType];

  return (
    <View style={styles.container}>
      {label ? <Text style={styles.label}>{label}</Text> : null}
      <View
        style={[
          styles.field,
          multiline && styles.fieldMultiline,
          !!error && styles.fieldError,
        ]}
      >
        <Ionicons
          name={resolvedIcon}
          size={20}
          color={colors.textSecondary}
          style={styles.icon}
        />
        <TextInput
          placeholderTextColor={colors.textSecondary}
          style={[styles.textInput, multiline && styles.textInputMultiline]}
          multiline={multiline}
          secureTextEntry={
            isPasswordField ? !isPasswordVisible : secureTextEntry
          }
          autoCapitalize={fieldType === "email" ? "none" : undefined}
          keyboardType={fieldType === "email" ? "email-address" : undefined}
          {...textInputProps}
        />
        {isPasswordField ? (
          <Ionicons
            name={isPasswordVisible ? "eye-off-outline" : "eye-outline"}
            size={20}
            color={colors.textSecondary}
            style={styles.icon}
            onPress={() => setIsPasswordVisible((visible) => !visible)}
          />
        ) : null}
      </View>
      {error ? <Text style={styles.errorText}>{error}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: spacing.xs,
  },
  label: {
    fontSize: typography.caption.fontSize,
    fontWeight: typography.caption.fontWeight,
    color: colors.textSecondary,
  },
  field: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: colors.inputBackground,
    borderRadius: radii.md,
    paddingHorizontal: spacing.md,
    height: 48,
    borderWidth: 1,
    borderColor: "transparent",
  },
  fieldMultiline: {
    height: undefined,
    minHeight: 96,
    alignItems: "flex-start",
    paddingVertical: spacing.sm,
  },
  fieldError: {
    borderColor: colors.accent,
  },
  icon: {
    marginRight: spacing.sm,
  },
  textInput: {
    flex: 1,
    fontSize: typography.body.fontSize,
    fontWeight: typography.body.fontWeight,
    color: colors.inputText,
    height: "100%",
  },
  textInputMultiline: {
    height: undefined,
    textAlignVertical: "top",
  },
  errorText: {
    fontSize: typography.caption.fontSize,
    color: colors.accent,
  },
});
