import Constants from 'expo-constants';

/**
 * Central place to read environment/runtime config.
 *
 * For real secrets/URLs, wire these up via `app.config.ts` `extra` fields
 * (per environment) and EAS `env` vars. Kept as simple placeholders here so
 * the app boots out of the box; replace with your real API base URL.
 */
type Extra = {
  apiBaseUrl?: string;
  orderHubUrl?: string;
  trackingHubUrl?: string;
  chatHubUrl?: string;
  rideHubUrl?: string;
  versionCheckPath?: string;
  environment?: 'development' | 'staging' | 'production';
};

const extra = (Constants.expoConfig?.extra ?? {}) as Extra;
const apiBaseUrl = extra.apiBaseUrl ?? 'https://api.yalla.lt/api';

export const env = {
  apiBaseUrl,
  orderHubUrl:
    extra.orderHubUrl ?? extra.rideHubUrl ?? apiBaseUrl.replace(/\/api\/?$/, '') + '/orderHub',
  trackingHubUrl:
    extra.trackingHubUrl ?? `${apiBaseUrl.replace(/\/+$/, '')}/orders/{orderId}/trackingHub`,
  chatHubUrl: extra.chatHubUrl ?? apiBaseUrl.replace(/\/api\/?$/, '') + '/chatHub',
  versionCheckPath: extra.versionCheckPath ?? '/app/version',
  environment: extra.environment ?? (__DEV__ ? 'development' : 'production'),
  appDomain: Constants.expoConfig?.extra?.appDomain ?? 'yalla.lt',
  protocol: Constants.expoConfig?.extra?.protocol ?? 'https',
} as const;
