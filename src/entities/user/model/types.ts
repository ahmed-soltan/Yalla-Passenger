export type PassengerUser = {
  id: string;
  phoneNumber: string;
  fullName: string | null;
  email: string | null;
  avatarUrl: string | null;
  dateOfBirth: string | null;
  gender: 'MALE' | 'FEMALE' | null;
  role: 'PASSENGER';
};

export type AuthTokens = {
  accessToken: string;
  refreshToken: string;
  requiresProfileCompletion: boolean;
  user: PassengerUser;
};

export type RefreshedAuthTokens = {
  accessToken: string;
  refreshToken: string;
};
