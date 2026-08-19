import * as Notifications from "expo-notifications";
import { useEffect, useRef } from "react";
import { useAuth } from "../contexts/AuthContext";
import { navigationRef } from "../navigation/navigationRef";
import { registerForPushNotificationsAsync } from "../services/pushNotifications";
import { registerPushToken } from "../services/pushTokens";

/** Interpreta o `data` de uma notificação e navega pra tela relevante. Tipos
 * sem tela própria (ex.: "ANNOUNCEMENT", que é só um aviso avulso, sem
 * entidade persistida) não fazem nada além de abrir o app — o que o toque na
 * notificação já faz sozinho. */
function navigateFromNotificationData(data: unknown) {
  if (!navigationRef.isReady() || typeof data !== "object" || data === null) {
    return;
  }
  const payload = data as Record<string, unknown>;

  if (payload.type === "NEW_EVENT" && typeof payload.eventId === "string") {
    navigationRef.navigate("Events", {
      screen: "EventDetail",
      params: { eventId: payload.eventId },
    });
  }
}

/**
 * Cuida de notificações push de ponta a ponta: registra o Expo Push Token no
 * backend assim que há um usuário logado, e navega para a tela relevante
 * quando o usuário toca numa notificação (app em background ou fechado).
 *
 * Chamado uma única vez, perto da raiz — ver `RootNavigator`.
 */
export function usePushNotifications() {
  const { user } = useAuth();

  // Evita re-registrar o token a cada re-render enquanto o mesmo usuário
  // segue logado — só quando `user` muda de fato (login, ou troca de conta).
  const registeredForUserId = useRef<string | null>(null);

  useEffect(() => {
    if (!user || registeredForUserId.current === user.id) return;
    registeredForUserId.current = user.id;

    void (async () => {
      const expoPushToken = await registerForPushNotificationsAsync();
      if (!expoPushToken) return;
      try {
        await registerPushToken(expoPushToken);
      } catch (error) {
        console.warn("Falha ao registrar o push token no backend:", error);
      }
    })();
  }, [user]);

  // Cobre tanto o toque com o app em background/fechado (cold start) quanto
  // em foreground — o hook resolve os dois casos da mesma forma.
  const lastNotificationResponse = Notifications.useLastNotificationResponse();

  useEffect(() => {
    if (!user || !lastNotificationResponse) return;
    navigateFromNotificationData(lastNotificationResponse.notification.request.content.data);
    // Limpa pra não navegar de novo se este efeito rodar outra vez (ex.:
    // usuário deslogar e logar de novo) sem uma nova notificação ter sido tocada.
    Notifications.clearLastNotificationResponse();
  }, [lastNotificationResponse, user]);
}