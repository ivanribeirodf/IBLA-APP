/**
 * Tipografia do app. Por definição visual, usamos só dois pesos — regular e
 * médio — nunca bold. Os tamanhos cobrem os três papéis de texto usados nas
 * telas: título, corpo e legenda.
 *
 * A fonte usada é a padrão do sistema por enquanto. Se o Figma especificar
 * uma família própria (ex.: Inter), troque aqui via `expo-font` — os
 * componentes consomem só os tokens abaixo, não a fonte diretamente.
 */
export const fontWeights = {
  regular: "400",
  medium: "500",
} as const;

export const fontSizes = {
  title: 22,
  body: 15,
  caption: 12,
} as const;

export const typography = {
  title: {
    fontSize: fontSizes.title,
    fontWeight: fontWeights.medium,
    lineHeight: 28,
  },
  body: {
    fontSize: fontSizes.body,
    fontWeight: fontWeights.regular,
    lineHeight: 22,
  },
  caption: {
    fontSize: fontSizes.caption,
    fontWeight: fontWeights.regular,
    lineHeight: 16,
  },
} as const;

export type TypographyToken = keyof typeof typography;
