import { z } from 'zod';

export const passengerProfileSchema = z.object({
  avatarUrl: z.string().trim().url('ارفع صورة شخصية صحيحة.').or(z.literal('')),
  fullName: z.string().trim().min(3, 'اكتب اسمك بالكامل.'),
  email: z.string().trim().email('اكتب بريدًا إلكترونيًا صحيحًا.').or(z.literal('')),
  dateOfBirth: z
    .string()
    .trim()
    .regex(/^\d{4}-\d{2}-\d{2}$/, 'اكتب تاريخ الميلاد بصيغة YYYY-MM-DD.')
    .refine((value) => {
      const date = new Date(`${value}T00:00:00.000Z`);
      return !Number.isNaN(date.getTime()) && date.toISOString().startsWith(value);
    }, 'اكتب تاريخ ميلاد صحيح.')
    .optional(),
  gender: z.enum(['MALE', 'FEMALE'], {
    error: 'اختر النوع.',
  }),
});

export type PassengerProfileInput = z.infer<typeof passengerProfileSchema>;
