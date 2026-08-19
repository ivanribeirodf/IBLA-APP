import type { NavigatorScreenParams } from "@react-navigation/native";
import type { Donation } from "../services/types";

/** Stack exibida quando não há usuário logado. */
export type AuthStackParamList = {
  Login: undefined;
  Register: undefined;
};

/**
 * As 5 abas principais, exibidas quando há um usuário logado. Cada valor é o
 * param list da stack interna daquela aba (em vez de `undefined` puro) para
 * permitir navegação aninhada tipada de fora da aba — ex.: pular direto pra
 * `EventDetail` a partir do toque numa notificação push (ver
 * `navigation/navigationRef.ts`).
 */
export type MainTabParamList = {
  Members: NavigatorScreenParams<MembersStackParamList> | undefined;
  Events: NavigatorScreenParams<EventsStackParamList> | undefined;
  Donations: NavigatorScreenParams<DonationsStackParamList> | undefined;
  PrayerRequests: NavigatorScreenParams<PrayerRequestsStackParamList> | undefined;
  Profile: undefined;
};

/** Stack interna da aba Membros: diretório → detalhe → edição do próprio perfil. */
export type MembersStackParamList = {
  MembersList: undefined;
  MemberDetail: { memberId: string };
  EditProfile: undefined;
};

/** Stack interna da aba Eventos: lista → detalhe → criação/edição. */
export type EventsStackParamList = {
  EventsList: undefined;
  EventDetail: { eventId: string };
  // `eventId` presente = editando; ausente = criando um evento novo.
  EventForm: { eventId?: string } | undefined;
};

/** Stack interna da aba Orações: lista → novo pedido. Sem tela de detalhe —
 * o backend não expõe GET /prayerRequests/:id. */
export type PrayerRequestsStackParamList = {
  PrayerRequestsList: undefined;
  NewPrayerRequest: undefined;
};

/** Stack interna da aba Doações: escolher valor → checkout Pix / histórico.
 * A doação completa (com QR code) viaja pelos params porque não existe
 * GET /donations/:id para buscá-la de novo depois. */
export type DonationsStackParamList = {
  DonationsHome: undefined;
  DonationCheckout: { donation: Donation };
  DonationHistory: undefined;
};
