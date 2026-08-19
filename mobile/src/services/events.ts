import { api } from "./api";
import type { Event, PaginatedResponse } from "./types";

export type EventsPeriodo = "futuros" | "passados";

export interface ListEventsParams {
  page: number;
  periodo: EventsPeriodo;
}

const PAGE_SIZE = 20;

export async function listEvents({
  page,
  periodo,
}: ListEventsParams): Promise<PaginatedResponse<Event>> {
  const { data } = await api.get<PaginatedResponse<Event>>("/events", {
    params: { page, pageSize: PAGE_SIZE, periodo },
  });
  return data;
}

export async function getEvent(id: string): Promise<Event> {
  const { data } = await api.get<{ event: Event }>(`/events/${id}`);
  return data.event;
}

/** Campos de POST /events e PUT /events/:id (ver `eventFields` no backend). */
export interface EventInput {
  titulo: string;
  descricao: string;
  dataInicio: string;
  dataFim: string;
  local: string;
  imagemUrl?: string;
}

export async function createEvent(input: EventInput): Promise<Event> {
  const { data } = await api.post<{ event: Event }>("/events", input);
  return data.event;
}

export async function updateEvent(
  id: string,
  input: Partial<EventInput>,
): Promise<Event> {
  const { data } = await api.put<{ event: Event }>(`/events/${id}`, input);
  return data.event;
}