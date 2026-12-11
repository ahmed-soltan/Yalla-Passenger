// features/tracking/model/service-config.ts
// One place that says how each kind of service talks and looks during a trip.
// Add a new service by adding one entry here, then make sure the backend sends its `serviceType`.
// "Order" is the umbrella for every request. serviceType says which service it is.
export type ServiceType = 'RIDE' | 'STORE_DELIVERY' | 'PARCEL';

type MarkerIcon = 'car' | 'storefront' | 'location' | 'home' | 'flag' | 'cube' | 'person';
type LiveStatus =
  | 'SEARCHING'
  | 'ACCEPTED'
  | 'ARRIVED'
  | 'HEADING_TO_PICKUP'
  | 'AT_PICKUP'
  | 'IN_PROGRESS'
  | 'AT_DESTINATION'
  | 'COMPLETED'
  | 'CANCELLED'
  | 'EXPIRED';

export type ServiceCopy = {
  noun: string; // "الرحلة"، "الطلب"، "الشحنة"
  steps: [string, string, string, string]; // the four stages shown under the progress bar
  statusText: Record<LiveStatus, string>; // localized label for each tracking status
  pickup: { label: string; icon: MarkerIcon };
  destination: { label: string; icon: MarkerIcon };
  amountLabel: string; // on the tracking and details screens
  estimateLabel: string; // while still searching for a captain
  feeShort: string; // prefix before the amount where space is tight
  completedTitle: string;
  cancelMessage: string;
  // A short code the customer is shown. RIDE: the trip PIN the captain must enter to start.
  // PARCEL: the handover code the sender shares with the receiver, and the captain must enter to deliver.
  code: { label: string; hint: string; shareMessage: string | null } | null;
};

export const serviceCopy: Record<ServiceType, ServiceCopy> = {
  RIDE: {
    noun: 'الرحلة',
    steps: ['الكابتن جاي ليك', 'وصل', 'في الرحلة', 'وصلت'],
    statusText: {
      SEARCHING: 'بندوّر على كابتن',
      ACCEPTED: 'الكابتن في الطريق ليك',
      ARRIVED: 'الكابتن وصل مكانك',
      HEADING_TO_PICKUP: 'الكابتن في الطريق ليك',
      AT_PICKUP: 'الكابتن وصل مكانك',
      IN_PROGRESS: 'في الطريق للوجهة',
      AT_DESTINATION: 'وصلت الوجهة',
      COMPLETED: 'وصلت بالسلامة',
      CANCELLED: 'اتلغت الرحلة',
      EXPIRED: 'انتهى البحث',
    },
    pickup: { label: 'نقطة الالتقاء', icon: 'location' },
    destination: { label: 'الوجهة', icon: 'flag' },
    amountLabel: 'الأجرة',
    estimateLabel: 'الأجرة المتوقعة',
    feeShort: '',
    completedTitle: 'وصلت بالسلامة',
    cancelMessage: 'الكابتن في الطريق ليك. هنوقف الرحلة، ومفيش أي رسوم عليك.',
    code: { label: 'رمز الرحلة', hint: 'قوله للكابتن لما تركب', shareMessage: null },
  },
  STORE_DELIVERY: {
    noun: 'الطلب',
    steps: ['رايح للمحل', 'في المحل', 'في الطريق ليك', 'تم التوصيل'],
    statusText: {
      SEARCHING: 'بندوّر على كابتن',
      ACCEPTED: 'الكابتن في الطريق للمحل',
      ARRIVED: 'الكابتن في المحل بيشتري طلبك',
      HEADING_TO_PICKUP: 'الكابتن في الطريق للمحل',
      AT_PICKUP: 'الكابتن في المحل بيشتري طلبك',
      IN_PROGRESS: 'الكابتن في الطريق ليك',
      AT_DESTINATION: 'الكابتن وصل عندك، استلم طلبك',
      COMPLETED: 'وصل طلبك',
      CANCELLED: 'اتلغى الطلب',
      EXPIRED: 'انتهى البحث',
    },
    pickup: { label: 'المحل', icon: 'storefront' },
    destination: { label: 'التوصيل', icon: 'home' },
    amountLabel: 'رسوم التوصيل',
    estimateLabel: 'رسوم التوصيل',
    feeShort: 'التوصيل ',
    completedTitle: 'وصل طلبك',
    cancelMessage: 'الكابتن في الطريق للمحل. هنوقف الطلب، ومفيش أي رسوم عليك.',
    code: null,
  },
  PARCEL: {
    noun: 'الشحنة',
    steps: ['رايح للمرسل', 'استلم الطرد', 'في الطريق للمستلم', 'تم التسليم'],
    statusText: {
      SEARCHING: 'بندوّر على كابتن',
      ACCEPTED: 'الكابتن في الطريق لاستلام الطرد',
      ARRIVED: 'الكابتن عند المرسل',
      HEADING_TO_PICKUP: 'الكابتن في الطريق لاستلام الطرد',
      AT_PICKUP: 'الكابتن عند المرسل',
      IN_PROGRESS: 'الطرد في الطريق للمستلم',
      AT_DESTINATION: 'الكابتن وصل عند المستلم',
      COMPLETED: 'اتسلّم الطرد',
      CANCELLED: 'اتلغى الشحن',
      EXPIRED: 'انتهى البحث',
    },
    pickup: { label: 'المرسل', icon: 'cube' },
    destination: { label: 'المستلم', icon: 'person' },
    amountLabel: 'رسوم الشحن',
    estimateLabel: 'رسوم الشحن',
    feeShort: 'الشحن ',
    completedTitle: 'اتسلّم الطرد',
    cancelMessage: 'الكابتن في الطريق لاستلام الطرد. هنوقف الطلب، ومفيش أي رسوم عليك.',
    code: {
      label: 'كود التسليم',
      hint: 'ابعته للمستلم. الكابتن هيطلبه منه عند التسليم',
      shareMessage: 'كود استلام طردك من يلا:',
    },
  },
};
