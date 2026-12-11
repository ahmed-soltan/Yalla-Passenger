import { request } from '@/shared/api/client';
import type { OrderDetails } from '@/entities/order-details/model/order-details-types';

// Set to false to call the real backend while developing.
const USE_MOCK = __DEV__;
const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));

// ---------- Mock: ids match the mock orders list ----------

function mockDetails(id: string): OrderDetails {
  const base: OrderDetails = {
    id,
    orderNumber: `YL-${10400 + (id.charCodeAt(id.length - 1) % 90)}`,
    serviceType: 'RIDE',
    status: 'COMPLETED',
    createdAt: new Date(Date.now() - 26 * 3_600_000).toISOString(),
    title: 'مشوار',
    store: null,
    pickup: { label: 'شارع الوسطاني' },
    destination: { label: 'محطة شبين الكوم' },
    items: [],
    customerInstructions: null,
    captain: { name: 'محمود حسن', vehicle: 'تويوتا كورولا، أبيض', plate: '4582 ع ن د' },
    cancelReason: null,
    fare: { lines: [{ label: 'أجرة الرحلة', amountPiastres: 4300, kind: 'charge' }], totalPiastres: 4300 },
    payments: [{ purpose: 'SERVICE_FEE', method: 'CASH', paid: true }],
    myRating: null,
    canRate: true,
    canReorder: true,
  };
  if (id === 'a1')
    return {
      ...base,
      status: 'ACCEPTED',
      createdAt: new Date(Date.now() - 6 * 60_000).toISOString(),
      destination: { label: 'جامعة المنوفية' },
      fare: { lines: [{ label: 'الأجرة المتوقعة', amountPiastres: 5950, kind: 'charge' }], totalPiastres: 5950 },
      payments: [{ purpose: 'SERVICE_FEE', method: 'CASH', paid: false }],
      canRate: false,
      canReorder: false,
    };
  if (id === 'a2' || id === 'p2')
    return {
      ...base,
      serviceType: 'STORE_DELIVERY',
      status: id === 'a2' ? 'ARRIVED' : 'COMPLETED',
      title: 'أسواق الأمل',
      store: { id: 'supermarkets-0', category: 'supermarkets' },
      pickup: { label: 'أسواق الأمل، شارع الجمهورية' },
      destination: { label: 'شارع الوسطاني' },
      items: ['٢ لتر لبن', 'عيش', '١ كيلو سكر', 'جبنة رومي'].map((name) => ({
        name,
        quantity: 1,
        unit: null,
      })),
      customerInstructions: null,
      fare: {
        lines: [
          { label: 'رسوم التوصيل', amountPiastres: 1500, kind: 'charge' },
          { label: 'خصم الطلب الأول', amountPiastres: 200, kind: 'discount' },
        ],
        totalPiastres: 1300,
      },
      payments: [{ purpose: 'SERVICE_FEE', method: 'CASH', paid: id !== 'a2' }],
      canRate: id !== 'a2',
      canReorder: id !== 'a2',
    };
  if (id === 'p3')
    return {
      ...base,
      status: 'CANCELLED',
      captain: null,
      cancelReason: 'اتلغى قبل ما كابتن يقبل الطلب',
      fare: { lines: [], totalPiastres: 0 },
      payments: [{ purpose: 'SERVICE_FEE', method: 'CASH', paid: false }],
      canRate: false,
    };
  if (id === 'p1') return { ...base, myRating: 5, canRate: false };
  return base;
}

export function fetchOrderDetails(id: string): Promise<OrderDetails> {
  if (USE_MOCK) return wait(350).then(() => mockDetails(id));
  return request<OrderDetails>({ method: 'GET', url: `/orders/${id}` });
}
