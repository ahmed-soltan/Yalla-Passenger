import type { ComponentProps } from 'react';
import type { Ionicons } from '@expo/vector-icons';
import { parseStoreType, storeInfoLine, storeTypes } from '@/entities/stores/model/store-types';
import type { ApiStore, StoreTypeId } from '@/entities/stores/model/store-types';

export type IconName = ComponentProps<typeof Ionicons>['name'];

export const services: { id: string; label: string; icon: IconName }[] = [
  { id: 'restaurants', label: 'مطاعم', icon: 'restaurant-outline' },
  { id: 'supermarkets', label: 'سوبر ماركت', icon: 'cart-outline' },
  { id: 'pharmacies', label: 'صيدليات', icon: 'medkit-outline' },
  { id: 'produce', label: 'خضار وفاكهة', icon: 'leaf-outline' },
  { id: 'bakery', label: 'مخبوزات', icon: 'cafe-outline' },
  { id: 'parcels', label: 'شحن طرود', icon: 'cube-outline' },
];

export const nearbyRestaurants: ApiStore[] = [
  {
    id: 'r1',
    name: 'ركن البرجر',
    category: 'restaurants',
    cuisine: 'برجر، سندوتشات',
    rating: 4.7,
    ratingCount: 128,
    imageUrl: null,
    isOpen: true,
    badge: null,
    distanceMeters: 240,
    etaMin: 20 * 60,
    etaMax: 30 * 60,
    deliveryFee: 0,
    freeDelivery: true,
  },
  {
    id: 'r2',
    name: 'كشري الركن',
    category: 'restaurants',
    cuisine: 'أكل مصري',
    rating: 4.6,
    ratingCount: 96,
    imageUrl: null,
    isOpen: true,
    badge: null,
    distanceMeters: 360,
    etaMin: 15 * 60,
    etaMax: 25 * 60,
    deliveryFee: 1200,
    freeDelivery: false,
  },
  {
    id: 'r3',
    name: 'حلويات السلة',
    category: 'restaurants',
    cuisine: 'حلويات',
    rating: 4.8,
    ratingCount: 143,
    imageUrl: null,
    isOpen: true,
    badge: null,
    distanceMeters: 220,
    etaMin: 25 * 60,
    etaMax: 35 * 60,
    deliveryFee: 1500,
    freeDelivery: false,
  },
];

export const supermarkets: ApiStore[] = [
  {
    id: 's1',
    name: 'أسواق الأمل',
    category: 'supermarkets',
    cuisine: 'بقالة وسوبر ماركت',
    rating: 4.5,
    ratingCount: 82,
    imageUrl: null,
    isOpen: true,
    badge: null,
    distanceMeters: 280,
    etaMin: 15 * 60,
    etaMax: 25 * 60,
    deliveryFee: 1500,
    freeDelivery: false,
  },
  {
    id: 's2',
    name: 'سوبر ماركت النور',
    category: 'supermarkets',
    cuisine: 'بقالة وسوبر ماركت',
    rating: 4.4,
    ratingCount: 75,
    imageUrl: null,
    isOpen: true,
    badge: null,
    distanceMeters: 290,
    etaMin: 25 * 60,
    etaMax: 35 * 60,
    deliveryFee: 0,
    freeDelivery: true,
  },
];

export const pharmacies: ApiStore[] = [
  {
    id: 'p1',
    name: 'صيدلية الشفاء',
    category: 'pharmacies',
    cuisine: 'أدوية ومستلزمات',
    rating: 4.8,
    ratingCount: 61,
    imageUrl: null,
    isOpen: true,
    badge: null,
    distanceMeters: 180,
    etaMin: 10 * 60,
    etaMax: 20 * 60,
    deliveryFee: 0,
    freeDelivery: true,
  },
];

type StoreVisual = {
  emoji: string;
  colors: [string, string];
  backgroundColor: string;
};

const STORE_VISUALS: Record<string, StoreVisual> = {
  seafood: {
    emoji: '🐟',
    colors: ['#D9EAEF', '#8BBBC8'],
    backgroundColor: '#D9EAEF',
  },
  grocery: {
    emoji: '🛒',
    colors: ['#E4EDDA', '#A8C58D'],
    backgroundColor: '#E4EDDA',
  },
  bakery: {
    emoji: '🥐',
    colors: ['#F5E5CB', '#D9B77D'],
    backgroundColor: '#F5E5CB',
  },
  pharmacy: {
    emoji: '💊',
    colors: ['#DCEBEF', '#91BFCB'],
    backgroundColor: '#DCEBEF',
  },
  restaurant: {
    emoji: '🍽️',
    colors: ['#F8D9BF', '#E8A27C'],
    backgroundColor: '#F8D9BF',
  },
  supermarket: {
    emoji: '🛒',
    colors: ['#E4EDDA', '#A8C58D'],
    backgroundColor: '#E4EDDA',
  },
  dessert: {
    emoji: '🍰',
    colors: ['#FDE2E4', '#F2A6B3'],
    backgroundColor: '#FDE2E4',
  },
  burger: {
    emoji: '🍔',
    colors: ['#F8D9BF', '#E8A27C'],
    backgroundColor: '#F8D9BF',
  },
  egyptian: {
    emoji: '🍛',
    colors: ['#F3E1D0', '#D5A477'],
    backgroundColor: '#F3E1D0',
  },
};

const CATEGORY_VISUALS: Record<StoreTypeId, string> = {
  restaurants: 'restaurant',
  supermarkets: 'supermarket',
  pharmacies: 'pharmacy',
  produce: 'grocery',
  bakery: 'bakery',
};

export function getStoreVisual(item: ApiStore): StoreVisual {
  const type = parseStoreType(item.category);
  const visual = type ? CATEGORY_VISUALS[type] : 'restaurant';
  return STORE_VISUALS[visual] ?? STORE_VISUALS.restaurant;
}

export function getCategoryLabel(item: ApiStore): string {
  const type = parseStoreType(item.category);
  return item.cuisine ?? (type ? storeTypes[type].title : 'متجر');
}

export function getDeliveryInfo(item: ApiStore): string {
  return storeInfoLine(item);
}

const distanceNumber = new Intl.NumberFormat('ar-EG', { maximumFractionDigits: 1 });

export function getStoreDistance(item: ApiStore): string {
  return item.distanceMeters < 1000
    ? `${distanceNumber.format(item.distanceMeters)} م`
    : `${distanceNumber.format(item.distanceMeters / 1000)} كم`;
}
