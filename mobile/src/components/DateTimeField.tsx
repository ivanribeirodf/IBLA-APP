import { Ionicons } from "@expo/vector-icons";
import RNDateTimePicker, {
  DateTimePickerAndroid,
} from "@react-native-community/datetimepicker";
import { useState } from "react";
import { Platform, Pressable, StyleSheet, Text, View } from "react-native";
import { colors, radii, spacing, typography } from "../theme";

interface DateTimeFieldProps {
  label: string;
  value: Date;
  onChange: (date: Date) => void;
  /** Impede escolher uma data/hora anterior a esta — usado para garantir que
   * o fim do evento não fique antes do início. */
  minimumDate?: Date;
}

function formatDateTime(date: Date): string {
  return date.toLocaleString("pt-BR", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

/**
 * Campo de data+hora com o mesmo visual do `Input`, usando o seletor nativo
 * da plataforma. No Android o picker é imperativo e só tem modo "date" OU
 * "time" por vez, então encadeamos os dois diálogos; no iOS o modo
 * "datetime" já cobre ambos numa tela só.
 */
export function DateTimeField({
  label,
  value,
  onChange,
  minimumDate,
}: DateTimeFieldProps) {
  const [iosPickerOpen, setIosPickerOpen] = useState(false);

  function openAndroidPickers() {
    DateTimePickerAndroid.open({
      value,
      mode: "date",
      minimumDate,
      onValueChange: (_event, pickedDate) => {
        DateTimePickerAndroid.open({
          value: pickedDate,
          mode: "time",
          onValueChange: (_e, pickedDateTime) => onChange(pickedDateTime),
        });
      },
    });
  }

  return (
    <View style={styles.container}>
      <Text style={styles.label}>{label}</Text>
      <Pressable
        style={styles.field}
        onPress={() =>
          Platform.OS === "android"
            ? openAndroidPickers()
            : setIosPickerOpen((open) => !open)
        }
      >
        <Ionicons
          name="calendar-outline"
          size={20}
          color={colors.textSecondary}
          style={styles.icon}
        />
        <Text style={styles.value}>{formatDateTime(value)}</Text>
      </Pressable>

      {Platform.OS === "ios" && iosPickerOpen ? (
        <RNDateTimePicker
          value={value}
          mode="datetime"
          minimumDate={minimumDate}
          display="spinner"
          onValueChange={(_event, pickedDateTime) => onChange(pickedDateTime)}
        />
      ) : null}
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
  },
  icon: {
    marginRight: spacing.sm,
  },
  value: {
    flex: 1,
    fontSize: typography.body.fontSize,
    fontWeight: typography.body.fontWeight,
    color: colors.inputText,
  },
});