import { createNavigationContainerRef } from "@react-navigation/native";
import type { MainTabParamList } from "./types";

/**
 * Ref imperativa pro `NavigationContainer` (ver `App.tsx`) — permite navegar
 * de fora da árvore de telas, onde não existe um `useNavigation()` local
 * disponível. Hoje o único uso é ao tocar numa notificação push (ver
 * `hooks/usePushNotifications.ts`).
 *
 * Só cobre as abas autenticadas: uma notificação push só chega pra quem já
 * está logado, então não há necessidade de navegar dentro da `AuthStack`.
 */
export const navigationRef = createNavigationContainerRef<MainTabParamList>();