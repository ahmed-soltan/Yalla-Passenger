import {
  HubConnectionBuilder,
  LogLevel,
  type HubConnection,
  HubConnectionState,
} from '@microsoft/signalr';
import { useEffect, useRef, useState } from 'react';

import type { RideCounterOffer, RideAcceptance } from '@/entities/ride/model/ride-types';
import { secureStorage, storageKeys } from '@/shared/lib/storage';
import { env } from '@/shared/config/env';

type OrderEventPayload = {
  orderId?: string;
  rideId?: string;
  counterOfferId?: string;
  counterOffer?: RideCounterOffer;
  status?: string;
  etaSeconds?: number | null;
};

type OrderRealtimeHandlers = {
  onAccepted?: (payload: RideAcceptance | OrderEventPayload) => void;
  onCounterOffer?: (payload: OrderEventPayload) => void;
  onCancelled?: (payload: OrderEventPayload) => void;
  onExpired?: (payload: OrderEventPayload) => void;
};

function payload(value: unknown): OrderEventPayload {
  return value && typeof value === 'object' ? (value as OrderEventPayload) : {};
}

export function useOrderSignalR(
  orderId: string,
  enabled: boolean,
  handlers: OrderRealtimeHandlers
) {
  const handlersRef = useRef(handlers);
  const [connectionState, setConnectionState] = useState<HubConnectionState>(
    HubConnectionState.Disconnected
  );

  useEffect(() => {
    handlersRef.current = handlers;
  }, [handlers]);

  useEffect(() => {
    if (!enabled || !orderId) return;

    let connection: HubConnection | null = null;
    let disposed = false;

    const start = async () => {
      const accessToken = await secureStorage.get(storageKeys.accessToken);
      if (disposed || !accessToken) return;

      connection = new HubConnectionBuilder()
        .withUrl(env.orderHubUrl, {
          accessTokenFactory: async () =>
            (await secureStorage.get(storageKeys.accessToken)) ?? accessToken,
        })
        .withAutomaticReconnect([0, 2_000, 5_000, 10_000])
        .configureLogging(__DEV__ ? LogLevel.Warning : LogLevel.Error)
        .build();

      const accepted = (value: unknown) => handlersRef.current.onAccepted?.(payload(value));
      const counterOffer = (value: unknown) => handlersRef.current.onCounterOffer?.(payload(value));
      const cancelled = (value: unknown) => handlersRef.current.onCancelled?.(payload(value));
      const expired = (value: unknown) => handlersRef.current.onExpired?.(payload(value));

      connection.onreconnected(async () => {
        setConnectionState(HubConnectionState.Connected);
        try {
          await connection?.invoke('JoinOrder', orderId);
        } catch (error) {
          if (!disposed) console.error('Failed to rejoin the order hub', error);
        }
      });
      connection.onreconnecting(() => setConnectionState(HubConnectionState.Reconnecting));
      connection.onclose(() => setConnectionState(HubConnectionState.Disconnected));

      // Generic events cover rides, parcels, and store deliveries.
      connection.on('OrderAccepted', accepted);
      connection.on('OrderCounterOffered', counterOffer);
      connection.on('OrderCancelled', cancelled);
      connection.on('OrderExpired', expired);

      // Keep compatibility with the current ride event names.
      connection.on('RideAccepted', accepted);
      connection.on('RideCounterOffered', counterOffer);
      connection.on('RideCancelled', cancelled);
      connection.on('RideExpired', expired);

      try {
        setConnectionState(HubConnectionState.Connecting);
        await connection.start();
        await connection.invoke('JoinOrder', orderId);
        setConnectionState(HubConnectionState.Connected);
      } catch (error) {
        setConnectionState(HubConnectionState.Disconnected);
        if (!disposed) console.error('Failed to connect to the order hub', error);
      }
    };

    void start();

    return () => {
      disposed = true;
      if (!connection) return;
      setConnectionState(HubConnectionState.Disconnected);
      void connection
        .invoke('LeaveOrder', orderId)
        .catch(() => undefined)
        .finally(() => connection?.stop());
    };
  }, [enabled, orderId]);

  return connectionState;
}
