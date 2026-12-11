// features/ride/services/ride-api.ts

import { LatLng } from '@/entities/store-order/model/store-order-types';
import { request } from '@/shared/api/client';
import type {
  CreateRideInput,
  RideAcceptance,
  RideCounterOffer,
  RideQuote,
  RideResponse,
  VehicleType,
} from '../model/ride-types';

// Set to false to call the real backend while developing.
const USE_MOCK = __DEV__;
const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));
export const round = (n: number) => Math.round(n * 100_000) / 100_000;

type RideQuoteResponse = Omit<RideQuote, 'route'> & {
  route: { encodedPolyline: string };
};

function decodePolyline(encoded: string): LatLng[] {
  const points: LatLng[] = [];
  let index = 0;
  let lat = 0;
  let lng = 0;

  while (index < encoded.length) {
    let result = 0;
    let shift = 0;
    let byte: number;
    do {
      byte = encoded.charCodeAt(index++) - 63;
      result |= (byte & 0x1f) << shift;
      shift += 5;
    } while (byte >= 0x20 && index < encoded.length);
    lat += result & 1 ? ~(result >> 1) : result >> 1;

    result = 0;
    shift = 0;
    do {
      byte = encoded.charCodeAt(index++) - 63;
      result |= (byte & 0x1f) << shift;
      shift += 5;
    } while (byte >= 0x20 && index < encoded.length);
    lng += result & 1 ? ~(result >> 1) : result >> 1;

    points.push({ lat: lat / 1e5, lng: lng / 1e5 });
  }

  return points;
}

export async function fetchQuote(
  pickup: LatLng,
  dest: LatLng,
  vehicleType: VehicleType
): Promise<RideQuote> {
  if (USE_MOCK) {
    return wait(450).then(() => ({
      quoteId: `dev-quote-${vehicleType.toLowerCase()}`,
      vehicleType,
      estimatedDistanceMeters: 7900,
      estimatedDurationSeconds: 1080,
      route: [pickup, dest],
      options: [
        {
          id: 'CAR_ECONOMY',
          vehicleType: 'CAR',
          name: 'اقتصادي',
          description: '٤ ركاب',
          etaSeconds: 180,
          farePiastres: 11000,
        },
        {
          id: 'CAR_COMFORT',
          vehicleType: 'CAR',
          name: 'مريح',
          description: '٤ ركاب',
          etaSeconds: null,
          farePiastres: 13500,
        },
        {
          id: 'MOTORCYCLE',
          vehicleType: 'MOTORCYCLE',
          name: 'موتوسيكل',
          description: 'لراكب واحد',
          etaSeconds: 240,
          farePiastres: 7000,
        },
        {
          id: 'SCOOTER',
          vehicleType: 'SCOOTER',
          name: 'سكوتر',
          description: 'لراكب واحد',
          etaSeconds: 300,
          farePiastres: 6500,
        },
      ],
      pricing: {
        currency: 'EGP',
        recommendedFarePiastres: vehicleType === 'CAR' ? 11000 : 7000,
        minimumFarePiastres: vehicleType === 'CAR' ? 8500 : 5500,
        maximumSuggestedFarePiastres: vehicleType === 'CAR' ? 15000 : 10000,
        commissionRateBasisPoints: 1500,
      },
    }));
  }
  const response = await request<RideQuoteResponse>({
    method: 'GET',
    url: '/orders/ride/quote',
    params: {
      serviceType: 'RIDE',
      pickupLatitude: pickup.lat,
      pickupLongitude: pickup.lng,
      destinationLatitude: dest.lat,
      destinationLongitude: dest.lng,
      vehicleType,
    },
  });

  return {
    ...response,
    route: decodePolyline(response.route.encodedPolyline),
  };
}

export function postRide(input: CreateRideInput, idempotencyKey: string): Promise<RideResponse> {
  if (USE_MOCK) {
    return wait(700).then(() => ({
      id: 'dev-ride-1',
      status: 'SEARCHING',
      vehicleType: input.vehicleType,
      pickup: input.pickup,
      destination: input.destination,
      trip: { estimatedDistanceMeters: 7900, estimatedDurationSeconds: 1080 },
      pricing: {
        passengerOfferedFarePiastres: input.passengerOfferedFarePiastres,
        currency: 'EGP',
        commissionRateBasisPoints: 1500,
        estimatedCaptainNetPiastres: Math.round(input.passengerOfferedFarePiastres * 0.85),
      },
      createdAt: new Date().toISOString(),
      expiresAt: new Date(Date.now() + 5 * 60_000).toISOString(),
    }));
  }
  return request<RideResponse>({
    method: 'POST',
    url: '/rides',
    data: { ...input, idempotencyKey },
  });
}

export function acceptRide(rideId: string): Promise<RideAcceptance> {
  return request<RideAcceptance>({ method: 'POST', url: `/rides/${rideId}/accept`, data: {} });
}

export function rejectRide(rideId: string, reason: string) {
  return request<{ rideId: string; dispatchStatus: string; message: string }>({
    method: 'POST',
    url: `/rides/${rideId}/reject`,
    data: { reason },
  });
}

export function sendRideCounterOffer(
  rideId: string,
  captainCounterFarePiastres: number,
  captainMessage?: string
): Promise<RideCounterOffer> {
  return request<RideCounterOffer>({
    method: 'POST',
    url: `/rides/${rideId}/counteroffers`,
    data: { captainCounterFarePiastres, captainMessage },
  });
}

export function acceptRideCounterOffer(
  rideId: string,
  counterOfferId: string
): Promise<RideAcceptance> {
  return request<RideAcceptance>({
    method: 'POST',
    url: `/rides/${rideId}/counteroffers/${counterOfferId}/accept`,
    data: {},
  });
}

export function rejectRideCounterOffer(rideId: string, counterOfferId: string, reason: string) {
  return request<{
    rideId: string;
    status: string;
    counterOffer: { id: string; status: string };
    message: string;
  }>({
    method: 'POST',
    url: `/rides/${rideId}/counteroffers/${counterOfferId}/reject`,
    data: { reason },
  });
}

export function cancelRide(rideId: string, reason: string) {
  return request<{
    rideId: string;
    status: string;
    cancelledById: string;
    cancelledAt: string;
  }>({
    method: 'POST',
    url: `/rides/${rideId}/cancel`,
    data: { reason },
  });
}
