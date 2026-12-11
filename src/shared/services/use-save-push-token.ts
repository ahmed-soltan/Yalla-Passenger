import { useMutation } from '@tanstack/react-query';
import { apiClient } from '../api/client';
import { DeviceInfo } from '@/entities/user/api/user-api';

export function useSavePushToken() {
  const mutation = useMutation({
    mutationFn: async ({
      token,
      platform,
      device,
    }: {
      token: string;
      platform: string;
      device: DeviceInfo;
    }) => {
      const response = await apiClient.post('/devices/push-tokens', {
        token,
        platform,
        device,
      });
      return response.data;
    },
  });

  return mutation;
}
