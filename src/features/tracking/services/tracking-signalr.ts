import { HubConnectionBuilder, LogLevel, type HubConnection } from '@microsoft/signalr';
import { useEffect, useRef } from 'react';

import type { TrackingRealtimeUpdate } from '@/entities/tracking/model/tracking-types';
import { env } from '@/shared/config/env';
import { secureStorage, storageKeys } from '@/shared/lib/storage';

type TrackingRealtimeHandlers = {
  onLocationUpdated: (update: TrackingRealtimeUpdate) => void;
};

export function useTrackingSignalR(
  orderId: string,
  enabled: boolean,
  handlers: TrackingRealtimeHandlers
) {
  const handlersRef = useRef(handlers);

  useEffect(() => {
    handlersRef.current = handlers;
  }, [handlers]);

  useEffect(() => {
    if (!enabled || !orderId) return;

    let connection: HubConnection | null = null;
    let disposed = false;

    const start = async () => {
      const accessToken = await secureStorage.get(storageKeys.accessToken);
      if (disposed) return;
      if (!accessToken) {
        console.error('Cannot connect to the tracking hub without an access token');
        return;
      }

      if (!env.trackingHubUrl.includes('{orderId}')) {
        console.error('The tracking hub URL must contain the {orderId} placeholder');
        return;
      }
      const hubUrl = env.trackingHubUrl.replace('{orderId}', encodeURIComponent(orderId));
      connection = new HubConnectionBuilder()
        .withUrl(hubUrl, {
          accessTokenFactory: async () =>
            (await secureStorage.get(storageKeys.accessToken)) ?? accessToken,
        })
        .withAutomaticReconnect([0, 2_000, 5_000, 10_000])
        .configureLogging(__DEV__ ? LogLevel.Warning : LogLevel.Error)
        .build();

      connection.on('CaptainLocationUpdated', (update: TrackingRealtimeUpdate) => {
        handlersRef.current.onLocationUpdated(update);
      });

      connection.onclose((error) => {
        if (error && !disposed) console.error('Tracking hub connection closed', error);
      });

      try {
        await connection.start();
      } catch (error) {
        if (!disposed) console.error('Failed to connect to the tracking hub', error);
      }
    };

    void start();

    return () => {
      disposed = true;
      void connection?.stop();
    };
  }, [enabled, orderId]);
}
