/** Stack exibida quando não há usuário logado. */
export type AuthStackParamList = {
  Login: undefined;
  Register: undefined;
};

/** As 5 abas principais, exibidas quando há um usuário logado. */
export type MainTabParamList = {
  Members: undefined;
  Events: undefined;
  Donations: undefined;
  PrayerRequests: undefined;
  Profile: undefined;
};
