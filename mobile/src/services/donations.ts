import { api } from "./api";
import type { Donation, DonationSummary, PaginatedResponse } from "./types";

const PAGE_SIZE = 20;

export async function createDonation(valor: number): Promise<Donation> {
  const { data } = await api.post<{ donation: Donation }>("/donations", { valor });
  return data.donation;
}

export async function listMyDonations(
  page: number,
): Promise<PaginatedResponse<DonationSummary>> {
  const { data } = await api.get<PaginatedResponse<DonationSummary>>(
    "/donations/me",
    { params: { page, pageSize: PAGE_SIZE } },
  );
  return data;
}