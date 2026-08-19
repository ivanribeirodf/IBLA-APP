import { api } from "./api";
import type { PaginatedResponse, PrayerRequest, PrayerRequestStatus } from "./types";

const PAGE_SIZE = 20;

export async function listPrayerRequests(
  page: number,
): Promise<PaginatedResponse<PrayerRequest>> {
  const { data } = await api.get<PaginatedResponse<PrayerRequest>>(
    "/prayer-requests",
    { params: { page, pageSize: PAGE_SIZE } },
  );
  return data;
}

export interface CreatePrayerRequestInput {
  titulo: string;
  descricao: string;
  anonimo: boolean;
}

export async function createPrayerRequest(
  input: CreatePrayerRequestInput,
): Promise<PrayerRequest> {
  const { data } = await api.post<{ prayerRequest: PrayerRequest }>(
    "/prayer-requests",
    input,
  );
  return data.prayerRequest;
}

export async function prayForRequest(id: string): Promise<PrayerRequest> {
  const { data } = await api.post<{ prayerRequest: PrayerRequest }>(
    `/prayer-requests/${id}/pray`,
  );
  return data.prayerRequest;
}

export async function updatePrayerRequestStatus(
  id: string,
  status: PrayerRequestStatus,
): Promise<PrayerRequest> {
  const { data } = await api.patch<{ prayerRequest: PrayerRequest }>(
    `/prayer-requests/${id}/status`,
    { status },
  );
  return data.prayerRequest;
}