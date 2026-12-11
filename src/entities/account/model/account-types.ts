// features/account/model/account-types.ts
import { z } from 'zod';

import type { LatLng } from '@/entities/store-order/model/store-order-types';

// ---------- Profile ----------

export const profileSchema = z.object({
  fullName: z.string().trim().min(2, 'اكتب اسمك بالكامل'),
  email: z.string().trim().email('اكتب بريدًا إلكترونيًا صحيحًا').or(z.literal('')),
  dateOfBirth: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, 'اختار تاريخ الميلاد صح')
    .or(z.literal('')),
  gender: z.enum(['MALE', 'FEMALE'], 'اختار النوع'),
  avatarUrl: z.string(), // '' when there is no photo
});
export type ProfileForm = z.infer<typeof profileSchema>;

// PATCH /auth/me. Send null to clear an optional field.
export type UpdateProfileInput = {
  fullName: string;
  email: string | null;
  dateOfBirth: string | null;
  gender: 'MALE' | 'FEMALE';
  avatarUrl: string | null;
};

// ---------- Saved places ----------

export type SavedPlaceType = 'HOME' | 'WORK' | 'OTHER';

// GET /saved-places. The backend keeps at most one HOME and one WORK.
export type SavedPlace = {
  id: string;
  type: SavedPlaceType;
  name: string; // "البيت", "الشغل", or the name the customer chose
  address: string;
  location: LatLng;
};

// POST /saved-places (new) and PUT /saved-places/:id (change)
export type SavePlaceInput = {
  id?: string;
  type: SavedPlaceType;
  name: string;
  address: string;
  location: LatLng;
};

// ---------- Trusted contacts ----------

// GET /trusted-contacts
export type TrustedContact = { id: string; name: string; phone: string };
export const MAX_TRUSTED_CONTACTS = 3;

// ---------- Support ----------

// GET /support-info
export type SupportInfo = { phone: string | null; whatsapp: string | null; hours: string };
