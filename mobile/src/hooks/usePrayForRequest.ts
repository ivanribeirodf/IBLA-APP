import { useMutation, useQueryClient } from "@tanstack/react-query";
import { prayForRequest } from "../services/prayerRequests";
import { patchPrayerRequestInCache } from "./usePrayerRequests";

export function usePrayForRequest() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => prayForRequest(id),
    onSuccess: (updated) => patchPrayerRequestInCache(queryClient, updated),
  });
}