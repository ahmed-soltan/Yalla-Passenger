import axios, { AxiosError, AxiosRequestConfig } from 'axios';

import { env } from '@shared/config/env';
import { secureStorage, storageKeys } from '@shared/lib/storage';
import { Platform } from 'react-native';

export const apiClient = axios.create({
  baseURL: env.apiBaseUrl,
  headers: {
    Accept: 'application/json',
    'Content-Type': 'application/json',
  },
  withCredentials: true,
});

/**
 * Normalized error shape that the rest of the application can rely on.
 */
export type ApiError = {
  status: number | null;
  message: string;
  code?: string;
};

/**
 * Convert Axios/backend errors into a predictable application error.
 */
export function toApiError(error: unknown): ApiError {
  if (axios.isAxiosError(error)) {
    const err = error;

    return {
      status: err.response?.status ?? null,
      message:
        err.response?.data?.error ??
        err.response?.data?.message ??
        err.message ??
        'Something went wrong',
      code: err.response?.data?.code,
    };
  }

  if (error instanceof Error) {
    return {
      status: null,
      message: error.message,
    };
  }

  return {
    status: null,
    message: 'Something went wrong',
  };
}

/**
 * Request interceptor.
 *
 * Web:
 *   Browser manages the sessionId cookie.
 *
 * Mobile:
 *   sessionId is stored in SecureStore, so we explicitly send it
 *   as a Cookie header.
 */
apiClient.interceptors.request.use(async (config) => {
  if (Platform.OS !== 'web') {
    const sessionId = await secureStorage.get(storageKeys.sessionId);

    if (sessionId) {
      config.headers = config.headers ?? {};
      config.headers.Authorization = `Session ${sessionId}`;
    }
  }

  return config;
});
/**
 * Response interceptor.
 *
 * Do not perform navigation here.
 * A 401 is handled by the auth/navigation layer.
 */
apiClient.interceptors.response.use(
  (response) => response,

  (error: unknown) => {
    if (!axios.isAxiosError(error)) {
      return Promise.reject(error);
    }

    return Promise.reject(error);
  }
);

/**
 * Typed request helper.
 */
export const apiRequest = async <T>(config: AxiosRequestConfig): Promise<T> => {
  const response = await apiClient({
    ...config,
    headers: {
      'Content-Type': 'application/json',
      ...config.headers,
    },
  });

  return response.data as T;
};

/**
 * Error handling wrapper.
 */
export const withErrorHandling = async <T>(promise: Promise<T>): Promise<T> => {
  try {
    return await promise;
  } catch (error: unknown) {
    throw toApiError(error);
  }
};

export default apiClient;
