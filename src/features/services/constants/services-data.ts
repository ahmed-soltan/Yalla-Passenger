// features/services/model/services-data.ts
import type { IconName } from '@/features/home/constants/home-data';

export type ServiceItem = {
  id: string;
  label: string;
  description: string;
  icon: IconName;
  enabled: boolean;
  group: 'delivery' | 'more';
};

// Static catalog for now. Later, merge this with `services` from GET /v1/home
// (id and enabled come from the backend; the description and icon can stay here).
export const serviceCatalog: ServiceItem[] = [
  {
    id: 'restaurants',
    label: 'مطاعم',
    description: 'أكل من أماكنك المفضلة',
    icon: 'restaurant-outline',
    enabled: true,
    group: 'delivery',
  },
  {
    id: 'supermarkets',
    label: 'سوبر ماركت',
    description: 'بقالة وكل احتياجات البيت',
    icon: 'cart-outline',
    enabled: true,
    group: 'delivery',
  },
  {
    id: 'pharmacies',
    label: 'صيدليات',
    description: 'أدوية ومستلزمات صحية',
    icon: 'medkit-outline',
    enabled: true,
    group: 'delivery',
  },
  {
    id: 'produce',
    label: 'خضار وفاكهة',
    description: 'طازة لحد باب البيت',
    icon: 'leaf-outline',
    enabled: true,
    group: 'delivery',
  },
  {
    id: 'bakery',
    label: 'مخبوزات',
    description: 'عيش وحلويات وفطائر',
    icon: 'cafe-outline',
    enabled: true,
    group: 'delivery',
  },

  {
    id: 'parcel',
    label: 'شحن',
    description: 'خدمة توصيل طلبيات من أي مكان',
    icon: 'cube-outline',
    enabled: true,
    group: 'more',
  }
];

export const rideTypes = ['اقتصادي', 'مريح', 'مميز'];
