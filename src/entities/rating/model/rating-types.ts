// features/rating/model/rating-types.ts
import type { ServiceType } from '@/entities/tracking/model/service-config';
import type { VehicleType } from '@/entities/ride/model/ride-types';

// GET /orders/:id/rating-context
export type RatingContext = {
  orderId: string;
  serviceType: ServiceType;
  vehicleType: VehicleType | null; // only for rides
  captain: { name: string; vehicle: string };
  amount: number; // piasters, shown as a reminder of what the trip cost
  alreadyRated: boolean;
  rating: number | null; // the stars given earlier, when alreadyRated
  tippingEnabled: boolean; // the backend decides, since payment is cash today
  tipOptions: number[]; // piasters, e.g. [500, 1000, 2000]
};

// POST /orders/:id/rating
export type RatingInput = {
  stars: number; // 1 to 5
  tags: string[];
  comment?: string;
  tipPiastres?: number;
};

export const starLabels = ['', 'سيء', 'مش كويس', 'عادي', 'كويس', 'ممتاز'];

const positive: Record<ServiceType, string[]> = {
  PARCEL: ['كابتن محترم', 'الطرد وصل سليم', 'اتسلّم في الميعاد'],
  RIDE: ['كابتن محترم', 'قيادة آمنة', 'العربية نضيفة', 'وصل بسرعة'],
  STORE_DELIVERY: ['كابتن محترم', 'وصل بسرعة', 'الطلب كان كامل', 'التغليف كويس'],
};
const negative: Record<ServiceType, string[]> = {
  PARCEL: ['الطرد اتأخر', 'الطرد وصل متضرر', 'تعامل مش كويس', 'التسليم مش زي المتفق عليه'],
  RIDE: ['قيادة مش آمنة', 'العربية مش نضيفة', 'اتأخر', 'تعامل مش كويس', 'طريق مش مناسب'],
  STORE_DELIVERY: [
    'الطلب ناقص',
    'الطلب مش زي ما طلبت',
    'اتأخر',
    'تعامل مش كويس',
    'التغليف مش كويس',
  ],
};

// What went well (4 or 5 stars) or what went wrong (3 or fewer). A motorcycle ride talks about the helmet, not the car.
export const tagsFor = (
  serviceType: ServiceType,
  stars: number,
  vehicleType?: VehicleType | null
) => {
  const list = stars >= 4 ? positive[serviceType] : negative[serviceType];
  if (serviceType !== 'RIDE' || (vehicleType !== 'MOTORCYCLE' && vehicleType !== 'SCOOTER'))
    return list;
  return list.map((t) =>
    t.replace('العربية نضيفة', 'الخوذة نضيفة').replace('العربية مش نضيفة', 'الخوذة مش نضيفة')
  );
};
export const tagPrompt = (stars: number) => (stars >= 4 ? 'إيه اللي عجبك؟' : 'إيه اللي حصل؟');
