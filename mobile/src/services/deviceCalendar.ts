import * as Calendar from "expo-calendar/legacy";
import { Platform } from "react-native";
import type { Event } from "./types";

/**
 * Só funções com sufixo `Async` importadas de `expo-calendar/legacy`
 * funcionam de verdade na SDK 57 — as mesmas funções importadas do pacote
 * principal (`expo-calendar`) lançam em runtime (API nova, não-async, ainda
 * incompleta para o que precisamos: criar evento numa agenda existente).
 */

class CalendarPermissionDeniedError extends Error {}

async function getWritableCalendarId(): Promise<string> {
  const { status } = await Calendar.requestCalendarPermissionsAsync();
  if (status !== "granted") {
    throw new CalendarPermissionDeniedError();
  }

  if (Platform.OS === "ios") {
    const defaultCalendar = await Calendar.getDefaultCalendarAsync();
    return defaultCalendar.id;
  }

  // Android não tem um "calendário padrão" único — pega o primeiro que
  // aceita novos eventos.
  const calendars = await Calendar.getCalendarsAsync(Calendar.EntityTypes.EVENT);
  const writable = calendars.find((calendar) => calendar.allowsModifications);
  if (!writable) {
    throw new Error("Nenhum calendário disponível no dispositivo para adicionar eventos.");
  }
  return writable.id;
}

/** Adiciona um evento da igreja ao calendário nativo do celular. Lança
 * `CalendarPermissionDeniedError` se o usuário negar a permissão. */
export async function addEventToDeviceCalendar(event: Event): Promise<void> {
  const calendarId = await getWritableCalendarId();
  await Calendar.createEventAsync(calendarId, {
    title: event.titulo,
    notes: event.descricao,
    location: event.local,
    startDate: new Date(event.dataInicio),
    endDate: new Date(event.dataFim),
  });
}

export { CalendarPermissionDeniedError };