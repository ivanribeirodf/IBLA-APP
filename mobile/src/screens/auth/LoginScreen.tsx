import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import { useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { Button } from "../../components/Button";
import { Input } from "../../components/Input";
import { useAuth } from "../../contexts/AuthContext";
import type { AuthStackParamList } from "../../navigation/types";
import { colors, spacing, typography } from "../../theme";

type Props = NativeStackScreenProps<AuthStackParamList, "Login">;

export function LoginScreen({ navigation }: Props) {
  const { signIn } = useAuth();
  const [email, setEmail] = useState("");
  const [senha, setSenha] = useState("");
  const [error, setError] = useState<string>();
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSubmit() {
    setError(undefined);
    setIsSubmitting(true);
    try {
      await signIn(email, senha);
      // Sucesso: o RootNavigator troca para as abas principais sozinho,
      // reagindo à mudança de `user` no AuthContext.
    } catch {
      setError("E-mail ou senha inválidos.");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Entrar</Text>

      <View style={styles.form}>
        <Input
          label="E-mail"
          fieldType="email"
          placeholder="seu@email.com"
          value={email}
          onChangeText={setEmail}
        />
        <Input
          label="Senha"
          fieldType="password"
          placeholder="Sua senha"
          value={senha}
          onChangeText={setSenha}
        />
        {error ? <Text style={styles.error}>{error}</Text> : null}

        <Button
          title="Entrar"
          onPress={() => void handleSubmit()}
          loading={isSubmitting}
          disabled={!email || !senha}
        />
      </View>

      <Pressable onPress={() => navigation.navigate("Register")}>
        <Text style={styles.link}>Não tem conta? Cadastre-se</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
    padding: spacing.lg,
    justifyContent: "center",
    gap: spacing.lg,
  },
  title: {
    fontSize: typography.title.fontSize,
    fontWeight: typography.title.fontWeight,
    color: colors.text,
    textAlign: "center",
  },
  form: {
    gap: spacing.md,
  },
  error: {
    fontSize: typography.caption.fontSize,
    color: colors.accent,
    textAlign: "center",
  },
  link: {
    fontSize: typography.body.fontSize,
    color: colors.primary,
    textAlign: "center",
  },
});
