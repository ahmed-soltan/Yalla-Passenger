// features/account/services/account-api.ts

import { request } from '@/shared/api/client';
import type {
  SavedPlace,
  SavePlaceInput,
  TrustedContact,
  UpdateProfileInput,
} from '@/entities/account/model/account-types';
import { fetchCurrentUser } from '@/entities/user/api/user-api';
import { PassengerUser } from '@/entities/user/model/types';

// Set to false to call the real backend while developing.
const USE_MOCK = __DEV__;
const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));
const uid = () => `m-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;

// ---------- Mock data ----------

let mockPlaces: SavedPlace[] = [
  {
    id: 'sp1',
    type: 'HOME',
    name: 'البيت',
    address: 'شارع الوسطاني، شبين الكوم',
    location: { lat: 30.5587, lng: 31.0142 },
  },
];
let mockContacts: TrustedContact[] = [];

// ---------- Profile ----------

export async function patchProfile(input: UpdateProfileInput): Promise<PassengerUser> {
  if (USE_MOCK) {
    await wait(500);
    const current = await fetchCurrentUser();
    return { ...current, ...input } as PassengerUser;
  }
  return request<PassengerUser>({ method: 'PATCH', url: '/auth/me', data: input });
}

// ---------- Saved places ----------

export const placesKey = ['saved-places'] as const;

export function fetchPlaces(): Promise<SavedPlace[]> {
  if (USE_MOCK) return wait(300).then(() => mockPlaces);
  return request<SavedPlace[]>({ method: 'GET', url: '/saved-places' });
}

export async function savePlace(input: SavePlaceInput): Promise<SavedPlace> {
  if (USE_MOCK) {
    await wait(350);
    // HOME and WORK are single slots, so saving one replaces the old one.
    const place: SavedPlace = {
      id: input.id ?? uid(),
      type: input.type,
      name: input.name,
      address: input.address,
      location: input.location,
    };
    mockPlaces = [
      ...mockPlaces.filter(
        (p) => p.id !== place.id && (input.type === 'OTHER' || p.type !== input.type)
      ),
      place,
    ];
    return place;
  }
  return input.id
    ? request<SavedPlace>({ method: 'PUT', url: `/saved-places/${input.id}`, data: input })
    : request<SavedPlace>({ method: 'POST', url: '/saved-places', data: input });
}

export function removePlace(id: string): Promise<void> {
  if (USE_MOCK) {
    mockPlaces = mockPlaces.filter((p) => p.id !== id);
    return wait(250) as Promise<void>;
  }
  return request<void>({ method: 'DELETE', url: `/saved-places/${id}` });
}

// ---------- Trusted contacts ----------

export const contactsKey = ['trusted-contacts'] as const;

export function fetchContacts(): Promise<TrustedContact[]> {
  if (USE_MOCK) return wait(300).then(() => mockContacts);
  return request<TrustedContact[]>({ method: 'GET', url: '/trusted-contacts' });
}

export function postContact(input: { name: string; phone: string }): Promise<TrustedContact> {
  if (USE_MOCK) {
    const c = { id: uid(), ...input };
    mockContacts = [...mockContacts, c];
    return wait(350).then(() => c);
  }
  return request<TrustedContact>({ method: 'POST', url: '/trusted-contacts', data: input });
}

export function removeContact(id: string): Promise<void> {
  if (USE_MOCK) {
    mockContacts = mockContacts.filter((c) => c.id !== id);
    return wait(250) as Promise<void>;
  }
  return request<void>({ method: 'DELETE', url: `/trusted-contacts/${id}` });
}
