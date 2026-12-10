import type { LoginRequest, LoginResponse } from '@/modules/auth/types';
import { api, apiRoute } from '@/api';

export const authServices = {
  login: async (payload: LoginRequest) => {
    return api.post<ApiResponse<LoginResponse>>(apiRoute('auth.login'), payload);
  },
};
