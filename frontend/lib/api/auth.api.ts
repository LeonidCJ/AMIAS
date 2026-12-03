import { apiRequest } from './http-client';
import type { AdminUserDto, RoleAuditLogDto } from '../types/domain.types';

export interface LoginChallengeResponse {
  requiresTwoFactor?: boolean;
  tempToken?: string;
  email?: string;
  message?: string;
  accessToken?: string;
  refreshToken?: string;
  user?: {
    id: string;
    email: string;
    role: string;
    customerName?: string;
    alias?: string;
    customerPhone?: string;
  };
}

export const authApi = {
  verifyTwoFactorLogin(tempToken: string, code: string) {
    return apiRequest<LoginChallengeResponse>('/auth/2fa/verify-login', {
      method: 'POST',
      body: { tempToken, code },
      defaultErrorMessage: 'Código de verificación 2FA incorrecto o expirado.',
    });
  },

  getTwoFactorStatus(token: string) {
    return apiRequest<{ enabled: boolean; backupCodesRemaining: number }>('/auth/2fa/status', {
      token,
      defaultErrorMessage: 'No se pudo consultar el estado de 2FA.',
    });
  },

  beginTwoFactorSetup(token: string) {
    return apiRequest<{ secret: string; qrCodeDataUrl: string }>('/auth/2fa/setup', {
      method: 'POST',
      token,
      defaultErrorMessage: 'No se pudo iniciar la configuración de 2FA.',
    });
  },

  enableTwoFactor(code: string, token: string) {
    return apiRequest<{ enabled: boolean; backupCodes: string[]; message: string }>(
      '/auth/2fa/enable',
      {
        method: 'POST',
        body: { code },
        token,
        defaultErrorMessage: 'El código ingresado es incorrecto.',
      },
    );
  },

  disableTwoFactor(currentPassword: string, code: string, token: string) {
    return apiRequest<{ enabled: boolean; message: string }>('/auth/2fa/disable', {
      method: 'POST',
      body: { currentPassword, code },
      token,
      defaultErrorMessage: 'No se pudo desactivar el 2FA. Verifica tus datos.',
    });
  },

  listAdminUsers(token: string, query?: string) {
    const qs = query?.trim() ? `?q=${encodeURIComponent(query.trim())}` : '';
    return apiRequest<{ users: AdminUserDto[]; auditLogs: RoleAuditLogDto[] }>(`/admin/users${qs}`, {
      token,
      defaultErrorMessage: 'Error al listar los usuarios del sistema.',
    });
  },

  updateAdminUserRole(
    targetUserId: string,
    payload: { role: string; currentPassword: string; reason?: string },
    token: string,
  ) {
    return apiRequest<{ message: string; user: AdminUserDto }>(`/admin/users/${targetUserId}/role`, {
      method: 'PATCH',
      body: payload,
      token,
      defaultErrorMessage: 'No se pudo cambiar el rol del usuario.',
    });
  },

  updateAdminUser(
    targetUserId: string,
    payload: {
      customerName?: string;
      alias?: string;
      customerPhone?: string;
      email?: string;
      role?: string;
      syncOrders?: boolean;
      reason?: string;
      currentPassword: string;
    },
    token: string,
  ) {
    return apiRequest<{ message: string; user: AdminUserDto; updatedOrdersCount?: number }>(
      `/admin/users/${targetUserId}`,
      {
        method: 'PATCH',
        body: payload,
        token,
        defaultErrorMessage: 'No se pudo actualizar los datos del usuario.',
      },
    );
  },
};
