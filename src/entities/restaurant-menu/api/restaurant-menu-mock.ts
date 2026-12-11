import type { RestaurantMenu } from '../model/restaurant-menu-types';

export const MOCK_MENU: RestaurantMenu = {
  restaurantId: 'restaurants-0',
  categories: [
    {
      id: 'mock-category-burgers',
      name: 'برجر',
      description: null,
      items: [
        {
          id: 'mock-item-classic-burger',
          name: 'برجر كلاسيك',
          description: 'برجر لحم مع خس وطماطم وصوص خاص',
          imageUrl: null,
          pricePiastres: 8500,
          isAvailable: true,
          optionGroups: [
            {
              id: 'mock-group-burger-size',
              name: 'الحجم',
              selectionType: 'SINGLE',
              isRequired: true,
              minSelect: 1,
              maxSelect: 1,
              options: [
                {
                  id: 'mock-option-burger-regular',
                  name: 'عادي',
                  priceDeltaPiastres: 0,
                  isDefault: true,
                  isAvailable: true,
                },
                {
                  id: 'mock-option-burger-double',
                  name: 'دبل',
                  priceDeltaPiastres: 3000,
                  isDefault: false,
                  isAvailable: true,
                },
              ],
            },
            {
              id: 'mock-group-burger-extras',
              name: 'إضافات',
              selectionType: 'MULTIPLE',
              isRequired: false,
              minSelect: 0,
              maxSelect: 2,
              options: [
                {
                  id: 'mock-option-burger-cheese',
                  name: 'جبنة إضافية',
                  priceDeltaPiastres: 1000,
                  isDefault: false,
                  isAvailable: true,
                },
                {
                  id: 'mock-option-burger-sauce',
                  name: 'صوص إضافي',
                  priceDeltaPiastres: 500,
                  isDefault: false,
                  isAvailable: true,
                },
              ],
            },
          ],
          discount: {
            type: 'PERCENTAGE',
            value: 10,
            discountedPricePiastres: 7650,
            endsAt: '2026-12-05T21:00:00Z',
          },
        },
        {
          id: 'mock-item-chicken-burger',
          name: 'برجر دجاج',
          description: 'دجاج مقرمش مع خس وصوص',
          imageUrl: null,
          pricePiastres: 7500,
          isAvailable: true,
          optionGroups: [],
          discount: null,
        },
      ],
    },
    {
      id: 'mock-category-sides',
      name: 'إضافات',
      description: null,
      items: [
        {
          id: 'mock-item-fries',
          name: 'بطاطس',
          description: 'بطاطس مقلية',
          imageUrl: null,
          pricePiastres: 3500,
          isAvailable: true,
          optionGroups: [],
          discount: null,
        },
        {
          id: 'mock-item-cola',
          name: 'كولا',
          description: null,
          imageUrl: null,
          pricePiastres: 2000,
          isAvailable: false,
          optionGroups: [],
          discount: null,
        },
      ],
    },
  ],
  offers: [
    {
      id: 'mock-offer-burger',
      name: 'خصم ١٠٪ على البرجر الكلاسيك',
      description: 'لفترة محدودة',
      offerType: 'PERCENTAGE',
      endsAt: '2026-12-05T21:00:00Z',
      items: [{ menuItemId: 'mock-item-classic-burger', quantity: 1, role: 'QUALIFYING' }],
    },
  ],
  updatedAt: '2026-12-01T08:00:00Z',
};
