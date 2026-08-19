import { useMutation, useQueryClient } from "@tanstack/react-query";
import { updatePrayerRequestStatus } from "../services/prayerRequests";
import type { PrayerRequestStatus } from "../services/types";
import { patchPrayerRequestInCache } from "./usePrayerRequests";

/** Admin/líder marcando um pedido como respondido (ver PATCH /:id/status). */
export function useUpdatePrayerRequestStatus() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, status }: { id: string; status: PrayerRequestStatus }) =>
      updatePrayerRequestStatus(id, status),
    onSuccess: (updated) => patchPrayerRequestInCache(queryClient, updated),
  });
}