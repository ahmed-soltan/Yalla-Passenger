// Development only. The screens always read `kind` from the backend response.
// While USE_MOCK is on, this one value decides which service the mock responses pretend to be.
// Change it to 'RIDE' or 'PARCEL' to preview the other services. Delete this file with the mocks.
import type { ServiceType } from '@/entities/tracking/model/service-config';

export const MOCK_SERVICE_TYPE: ServiceType = 'RIDE';
