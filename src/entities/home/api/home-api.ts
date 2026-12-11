import { nearbyRestaurants, pharmacies, supermarkets } from '@/features/home/constants/home-data';
import type { ApiStore } from '@/entities/stores/model/store-types';
import { request } from '@/shared/api/client';

type Coordinates = {
  longitude: number;
  latitude: number;
};

export async function getNearbyRestaurants({ longitude, latitude }: Coordinates) {
  if (__DEV__) {
    return Promise.resolve(nearbyRestaurants);
  }

  return request<ApiStore[]>({
    method: 'GET',
    url: '/restaurants/nearby',
    params: { longitude, latitude },
  });
}

export async function getNearbySupermarkets({ longitude, latitude }: Coordinates) {
  if (__DEV__) {
    return Promise.resolve(supermarkets);
  }

  return request<ApiStore[]>({
    method: 'GET',
    url: '/supermarkets/nearby',
    params: { longitude, latitude },
  });
}

export async function getNearbyPharmacies({ longitude, latitude }: Coordinates) {
  if (__DEV__) {
    return Promise.resolve(pharmacies);
  }

  return request<ApiStore[]>({
    method: 'GET',
    url: '/pharmacies/nearby',
    params: { longitude, latitude },
  });
}
