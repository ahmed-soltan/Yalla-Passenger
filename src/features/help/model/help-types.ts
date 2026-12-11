// features/help/model/help-types.ts

import type { ServiceType } from '@/entities/tracking/model/service-config';

export type { ServiceType };

export type HelpIssue = {
  id: string;
  label: string; // "الطلب ناقص"
  hint: string | null; // one short line under the label
  detailsRequired: boolean; // the customer must explain before sending
};

// GET /orders/:id/help
// The backend decides which issues apply, based on the service type and the order's state,
// so you can change the list without releasing a new app version.
export type HelpContext = {
  orderId: string;
  orderNumber: string;
  serviceType: ServiceType;
  title: string; // "مشوار" or the store name
  createdAt: string; // ISO
  statusLabel: string; // ready to show: "تم", "اتلغى", "الكابتن في الطريق"
  isActive: boolean; // the order is still in progress
  captainPhone: string | null; // only while the order is active
  supportPhone: string | null;
  issues: HelpIssue[];
};

// POST /orders/:id/help-requests
export type HelpRequestInput = { issueId: string; message?: string };
export type HelpRequestResult = { ticketNumber: string };

export const MIN_DETAILS_LENGTH = 10;
export const EMERGENCY_NUMBER = '122'; // police
