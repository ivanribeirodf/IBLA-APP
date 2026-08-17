/**
 * Paleta de cores do app, baseada na identidade visual "Batista Livre Acesso
 * Church" definida no Figma. Os valores abaixo são um ponto de partida —
 * ajuste conforme o Figma for refinado.
 */
export const colors = {
  /** Fundo padrão das telas. */
  background: "#15171B",
  /** Fundo de cards e superfícies elevadas sobre o `background`. */
  surface: "#1E2126",
  /** Fundo dos campos de input — claro, para contrastar com o app escuro. */
  inputBackground: "#E8E8EA",
  /** Texto usado sobre `inputBackground` (precisa ser escuro para contraste). */
  inputText: "#15171B",
  /** Verde principal — ações primárias (botões preenchidos, links de destaque). */
  primary: "#1FA971",
  /** Vermelho de marca — usar com moderação (logo, acentos pontuais). Não é
   * cor de ação primária. */
  accent: "#D42E2E",
  /** Texto principal sobre `background`/`surface`. */
  text: "#F5F5F5",
  /** Texto secundário/legendas sobre `background`/`surface`. */
  textSecondary: "#9CA3AF",
} as const;

export type ColorToken = keyof typeof colors;
