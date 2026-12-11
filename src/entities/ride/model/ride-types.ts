// features/ride/model/ride-types.ts
import type { LatLng } from '@/entities/store-order/model/store-order-types';

// What the customer rides on. A single passenger is often cheaper on a motorcycle or a scooter.
export type VehicleType = 'CAR' | 'MOTORCYCLE' | 'SCOOTER';

// One option the customer can pick, in one vehicle type.
export type RideOption = {
  id: string; // "CAR_ECONOMY", "CAR_COMFORT", "MOTORCYCLE", "SCOOTER"...: the backend owns the list
  vehicleType: VehicleType;
  name: string;
  description: string;
  etaSeconds: number | null; // nearest available captain of this class, null when none
  farePiastres: number; // known up front for a ride
};

// UI-normalized response from GET /orders/quote.
export type RideQuote = {
  quoteId: string;
  vehicleType: VehicleType;
  estimatedDistanceMeters: number;
  estimatedDurationSeconds: number;
  route: LatLng[]; // decoded path to draw on the map
  options: RideOption[];
  pricing: {
    currency: string;
    recommendedFarePiastres: number;
    minimumFarePiastres: number;
    maximumSuggestedFarePiastres: number;
    commissionRateBasisPoints: number;
  };
};

// POST /rides
export type CreateRideInput = {
  quoteId: string;
  optionId: string;
  vehicleType: VehicleType;
  pickup: { latitude: number; longitude: number; address: string };
  destination: { latitude: number; longitude: number; address: string };
  passengerOfferedFarePiastres: number;
  passengerNote?: string;
};

export type RideResponse = {
  id: string;
  status: 'SEARCHING' | 'ACCEPTED' | 'CANCELLED' | string;
  vehicleType: VehicleType;
  pickup: CreateRideInput['pickup'];
  destination: CreateRideInput['destination'];
  trip: { estimatedDistanceMeters: number; estimatedDurationSeconds: number };
  pricing: {
    passengerOfferedFarePiastres: number;
    currency: string;
    commissionRateBasisPoints: number;
    estimatedCaptainNetPiastres: number;
  };
  createdAt: string;
  expiresAt: string;
};

export type RideCaptain = {
  id: string;
  name: string;
  phone: string;
  photoUrl: string | null;
  rating: number | null;
  vehicle: {
    type: VehicleType;
    brand: string;
    model: string;
    color: string;
    plateNumber: string;
  };
};

export type RideAcceptance = {
  rideId: string;
  status: 'ACCEPTED';
  captain: RideCaptain;
  pricing: {
    agreedFarePiastres: number;
    commissionRateBasisPoints: number;
    commissionAmountPiastres: number;
    captainNetAmountPiastres: number;
    currency: string;
    settlementStatus: string;
  };
  acceptedAt: string;
};

export type RideCounterOffer = {
  id: string;
  rideId: string;
  status: 'PENDING' | 'ACCEPTED' | 'REJECTED' | string;
  captainCounterFarePiastres: number;
  currency: string;
  commissionRateBasisPoints: number;
  estimatedCaptainNetPiastres: number;
  captainMessage: string | null;
  createdAt: string;
  expiresAt: string;
};
