import { useMutation, useQueryClient } from "@tanstack/react-query";
import { createEvent, updateEvent, type EventInput } from "../services/events";
import type { Event } from "../services/types";

/** Cria ou edita um evento — mesmo formulário serve para os dois casos. */
export function useSaveEvent(eventId?: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (input: EventInput) =>
      eventId ? updateEvent(eventId, input) : createEvent(input),
    onSuccess: (event: Event) => {
      queryClient.setQueryData(["events", "detail", event.id], event);
      void queryClient.invalidateQueries({ queryKey: ["events", "list"] });
    },
  });
}