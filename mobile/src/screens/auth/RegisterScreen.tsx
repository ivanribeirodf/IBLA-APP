import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import axios from "axios";
import { useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { Button } from "../../components/Button";
import { Input } from "../../components/Input";
import { useAuth } from "../../contexts/AuthContext";
import type { AuthStackParamList } from "../../navigation/types";
import { colors, spacing, typography } from "../../theme";

type Props = NativeStackScreenProps<AuthStackParamList, "Register">;

/** Mensagem de erro genérica extraída de uma resposta `{ error: { message } }`. */
function extractErrorMessage(error: unknown, fallback: string): string {
  if (axios.isAxiosError(error) && error.response?.data?.error?.message) {
    return error.response.data.error.message as string;
  }
  return fallback;
}

export function RegisterScreen({ navigation }: Props) {
  const { signUp } = useAuth();
  const [nome, setNome] = useState("");
  const [email, setEmail] = useState("");
  const [telefone, setTelefone] = useState("");
  const [endereco, setEndereco] = useState("");
  const [senha, setSenha] = useState("");
  const [confirmarSenha, setConfirmarSenha] = useState("");
  const [error, setError] = useState<string>();
  const [isSubmitting, setIsSubmitting] = useState(false);

  const senhasConferem = senha === confirmarSenha;
  const canSubmit =
    !!nome && !!email && senha.length >= 8 && senhasConferem;

  async function handleSubmit() {
    if (!senhasConferem) {
      setError("As senhas não conferem.");
      return;
    }

    setError(undefined);
    setIsSubmitting(true);
    try {
      await signUp({
        nome,
        email,
        senha,
        telefone: telefone || undefined,
        endereco: endereco || undefined,
      });
      // Sucesso: o RootNavigator troca para as abas principais sozinho,
      // reagindo à mudança de `user` no AuthContext (mesmo padrão do login).
    } catch (err) {
      setError(extractErrorMessage(err, "Não foi possível criar sua conta."));
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
      keyboardShouldPersistTaps="handled"
    >
      <Text style={styles.title}>Criar conta</Text>

      <View style={styles.form}>
        <Input
          label="Nome"
          fieldType="name"
          placeholder="Seu nome completo"
          value={nome}
          onChangeText={setNome}
        />
        <Input
          label="E-mail"
          fieldType="email"
          placeholder="seu@email.com"
          value={email}
          onChangeText={setEmail}
        />
        <Input
          label="Celular"
          fieldType="phone"
          placeholder="(00) 00000-0000"
          value={telefone}
          onChangeText={setTelefone}
        />
        <Input
          label="Endereço"
          fieldType="location"
          placeholder="Sua rua, número, bairro"
          value={endereco}
          onChangeText={setEndereco}
        />
        <Input
          label="Senha"
          fieldType="password"
          placeholder="Pelo menos 8 caracteres"
          value={senha}
          onChangeText={setSenha}
        />
        <Input
          label="Repetir senha"
          fieldType="password"
          placeholder="Digite a senha novamente"
          value={confirmarSenha}
          onChangeText={setConfirmarSenha}
          error={
            confirmarSenha && !senhasConferem
              ? "As senhas não conferem."
              : undefined
          }
        />
        {error ? <Text style={styles.error}>{error}</Text> : null}

        <Button
          title="Cadastrar"
          onPress={() => void handleSubmit()}
          loading={isSubmitting}
          disabled={!canSubmit}
        />
      </View>

      <Pressable onPress={() => navigation.navigate("Login")}>
        <Text style={styles.link}>Já tem conta? Entrar</Text>
      </Pressable>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  content: {
    padding: spacing.lg,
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