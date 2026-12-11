import * as Location from 'expo-location';
import { apiClient } from '../api/client';

type PassengerLocation = {
  latitude: number;
  longitude: number;
  address: string | null;
  street: string | null;
  city: string | null;
};

type ReverseGeocodeResponse = {
  label: string;
  formatted: string;
  street?: string | null;
  city?: string | null;
};

const MOCK_LOCATION: PassengerLocation = {
  latitude: 30.5538742,
  longitude: 31.0129367,
  address: 'شارع عبد الرحيم، شبين الكوم، المنوفية',
  street: 'شارع عبد الرحيم',
  city: 'شبين الكوم',
};

export async function getPassengerLocation(): Promise<PassengerLocation> {
  if (__DEV__) {
    return MOCK_LOCATION;
  }

  const { status } = await Location.requestForegroundPermissionsAsync();

  if (status !== 'granted') {
    throw new Error('Location permission was not granted');
  }

  const position = await Location.getCurrentPositionAsync({
    accuracy: Location.Accuracy.High,
  });

  const { latitude, longitude } = position.coords;

  const response = await apiClient.get<ReverseGeocodeResponse>('/geo/reverse', {
    params: { lat: latitude, lng: longitude },
  });

  return {
    latitude,
    longitude,
    address: response.data.formatted,
    street: response.data.street ?? response.data.label,
    city: response.data.city ?? null,
  };
}
