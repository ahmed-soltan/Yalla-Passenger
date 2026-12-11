import type { IconName } from '@/features/home/constants/home-data';
import type { ServiceType } from '@/entities/tracking/model/service-config';

export type ActivityStatus =
  'SEARCHING' | 'ACCEPTED' | 'ARRIVED' | 'IN_PROGRESS' | 'COMPLETED' | 'CANCELLED' | 'EXPIRED';

// Matches the proposed GET /v1/activity response item.
export type ActivityItem = {
  id: string;
  serviceType: ServiceType;
  title: string;
  subtitle: string; // route for rides, item summary for orders
  status: ActivityStatus;
  progress: number | null; // 0..1 for active items
  totalPiastres: number;
  createdAt: string; // ISO
};

export const typeIcon: Record<ServiceType, IconName> = {
  RIDE: 'car-outline',
  STORE_DELIVERY: 'bag-handle-outline',
  PARCEL: 'cube-outline',
};

const iso = (minutesAgo: number) => new Date(Date.now() - minutesAgo * 60_000).toISOString();

// Static data for now. Replace with GET /v1/activity?status=active|past.
export const mockActivity: ActivityItem[] = [
  {
    id: 'a1',
    serviceType: 'RIDE',
    title: 'مشوار إلى جامعة المنوفية',
    subtitle: 'من شارع الوسطاني',
    status: 'ACCEPTED',
    progress: 0.35,
    totalPiastres: 5950,
    createdAt: iso(6),
  },
  {
    id: 'a2',
    serviceType: 'STORE_DELIVERY',
    title: 'ركن البرجر',
    subtitle: '٣ أصناف',
    status: 'ARRIVED',
    progress: 0.25,
    totalPiastres: 1500,
    createdAt: iso(12),
  },
  {
    id: 'p1',
    serviceType: 'RIDE',
    title: 'مشوار إلى محطة شبين الكوم',
    subtitle: 'من شارع الوسطاني',
    status: 'COMPLETED',
    progress: null,
    totalPiastres: 4300,
    createdAt: iso(60 * 26),
  },
  {
    id: 'p2',
    serviceType: 'STORE_DELIVERY',
    title: 'أسواق الأمل',
    subtitle: '٨ أصناف',
    status: 'COMPLETED',
    progress: null,
    totalPiastres: 1500,
    createdAt: iso(60 * 50),
  },
  {
    id: 'p3',
    serviceType: 'RIDE',
    title: 'مشوار إلى مول المنوفية',
    subtitle: 'من شارع الجلاء',
    status: 'CANCELLED',
    progress: null,
    totalPiastres: 0,
    createdAt: iso(60 * 90),
  },
  {
    id: 'p4',
    serviceType: 'PARCEL',
    title: 'طرد إلى سارة أحمد',
    subtitle: 'حجم متوسط',
    status: 'COMPLETED',
    progress: null,
    totalPiastres: 4000,
    createdAt: iso(60 * 140),
  },
];

// ---------- Formatting ----------

const num = new Intl.NumberFormat('ar-EG');
const dateFmt = new Intl.DateTimeFormat('ar-EG', {
  day: 'numeric',
  month: 'long',
  hour: 'numeric',
  minute: '2-digit',
});

export const formatMoney = (piasters: number) => `${num.format(piasters / 100)} ج.م`;
export const formatWhen = (isoDate: string) => dateFmt.format(new Date(isoDate));
