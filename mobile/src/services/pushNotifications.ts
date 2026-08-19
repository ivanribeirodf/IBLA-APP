import Constants from "expo-constants";
import * as Device from "expo-device";
import * as Notifications from "expo-notifications";
import { Platform } from "react-native";

// Como notificações recebidas com o app aberto (foreground) devem se
// comportar — sem isso, por padrão elas não aparecem enquanto o app está em
// primeiro plano. Fica no escopo do módulo (não num hook) porque é
// configuração global do SDK, não estado de um componente.
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowBanner: true,
    shouldShowList: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
  }),
});

/**
 * Pede permissão de notificações e obtém o Expo Push Token do dispositivo.
 *
 * Nunca lança — devolve `null` (só avisando no console) em qualquer situação
 * que impeça obter um token de verdade: simulador/emulador (não tem push
 * token real), permissão negada pelo usuário, ou falta de
 * `extra.eas.projectId` no app.json (necessário rodar `eas init` uma vez;
 * sem isso a Expo não sabe a qual projeto atribuir o token).
 */
export async function registerForPushNotificationsAsync(): Promise<string | null> {
  if (!Device.isDevice) {
    console.warn(
      "Notificações push exigem um dispositivo físico — não funcionam em simulador/emulador.",
    );
    return null;
  }

  if (Platform.OS === "android") {
    await Notifications.setNotificationChannelAsync("default", {
      name: "default",
      importance: Notifications.AndroidImportance.DEFAULT,
    });
  }

  const { status: existingStatus } = await Notifications.getPermissionsAsync();
  let status = existingStatus;
  if (status !== "granted") {
    ({ status } = await Notifications.requestPermissionsAsync());
  }
  if (status !== "granted") {
    console.warn("Usuário negou a permissão de notificações.");
    return null;
  }

  const projectId = Constants.expoConfig?.extra?.eas?.projectId as string | undefined;
  if (!projectId) {
    console.warn(
      "Falta configurar extra.eas.projectId no app.json (rode `eas init`) para obter o Expo Push Token.",
    );
    return null;
  }

  try {
    const { data: expoPushToken } = await Notifications.getExpoPushTokenAsync({ projectId });
    return expoPushToken;
  } catch (error) {
    console.warn("Falha ao obter o Expo Push Token:", error);
    return null;
  }
}