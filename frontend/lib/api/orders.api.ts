import { apiRequest } from './http-client';

export interface DeliveryPreferencesPayload {
  deliveryMode?: 'LIMA_COURIER' | 'SHALOM';
  deliveryAddress?: string;
  deliveryDistrict?: string;
  deliveryReference?: string;
  recipientDni?: string;
  recipientFullName?: string;
  recipientPhone?: string;
  shalomAgencyAddress?: string;
}

export interface CreateCheckoutOrderPayload extends DeliveryPreferencesPayload {
  customerName: string;
  customerPhone: string;
  items: {
    productId?: string;
    sizeId: string;
    quantity: number;
    isCustomDtf?: boolean;
    cutId?: string;
    zoneId?: string;
    colorId?: string;
    customArtUrl?: string;
    customPlacement?: Record<string, unknown>;
  }[];
}

export const ordersApi = {
  createCheckoutOrder(payload: CreateCheckoutOrderPayload) {
    return apiRequest<{
      message: string;
      order: {
        id: string;
        orderNumber: string;
        customerName: string;
        customerPhone: string;
        totalAmount: number;
        shippingCost?: number;
        deliveryMode?: 'LIMA_COURIER' | 'SHALOM';
        deliveryDistrict?: string | null;
        shalomAgencyAddress?: string | null;
        status: string;
      };
    }>('/orders/checkout', {
      method: 'POST',
      body: payload,
      defaultErrorMessage: 'Error al crear la orden.',
    });
  },

  getWorkshopPriorityQueue(token: string) {
    return apiRequest<any[]>('/workshop/priority-queue', {
      token,
      defaultErrorMessage: 'Error al obtener la cola priorizada del taller.',
    });
  },

  startProduction(orderId: string, token: string) {
    return apiRequest(`/workshop/orders/${orderId}/start-production`, {
      method: 'POST',
      token,
      defaultErrorMessage: 'Falta de stock o error al iniciar confección.',
    });
  },

  updateOrderStatus(orderId: string, status: string, token: string, reason?: string) {
    return apiRequest(`/orders/${orderId}/status`, {
      method: 'PATCH',
      body: { status, ...(reason ? { reason } : {}) },
      token,
      defaultErrorMessage: 'Error al actualizar el estado del pedido.',
    });
  },

  getArtPresignedUrl(orderId: string, itemId: string, token: string) {
    return apiRequest<any>(
      `/workshop/orders/${orderId}/items/${itemId}/art-presigned-url`,
      {
        token,
        defaultErrorMessage: 'Error al solicitar el archivo o enlace del arte DTF.',
      },
    );
  },

  getMyProfileAndPattern(token: string) {
    return apiRequest<any>('/customers/me/profile-and-pattern', {
      token,
      defaultErrorMessage: 'Error al obtener tu perfil e historial.',
    });
  },

  getCustomerProfileAndPattern(identifier: string, token?: string) {
    return apiRequest<any>(`/customers/${encodeURIComponent(identifier)}/profile-and-pattern`, {
      token,
      defaultErrorMessage: 'Error al obtener el perfil e historial del cliente.',
    });
  },

  updateMyPreferences(
    payload: DeliveryPreferencesPayload & {
      customerName?: string;
      alias?: string;
      customerPhone?: string;
      preferredCutId?: string;
      preferredSizeId?: string;
    },
    token: string,
  ) {
    return apiRequest<any>('/customers/me/preferences', {
      method: 'PATCH',
      body: payload,
      token,
      defaultErrorMessage: 'Error al actualizar tus preferencias.',
    });
  },

  updateCustomerPreferences(
    identifier: string,
    payload: DeliveryPreferencesPayload & {
      customerName?: string;
      alias?: string;
      customerPhone?: string;
      preferredCutId?: string;
      preferredSizeId?: string;
    },
    token?: string,
  ) {
    return apiRequest<any>(`/customers/${encodeURIComponent(identifier)}/preferences`, {
      method: 'PATCH',
      body: payload,
      token,
      defaultErrorMessage: 'Error al actualizar tus preferencias.',
    });
  },

  updateAccountCredentials(
    payload: { currentPassword: string; newEmail?: string; newPassword?: string; newPhone?: string },
    token: string,
  ) {
    return apiRequest<{
      message: string;
      accessToken: string;
      user: {
        id?: string;
        email?: string;
        customerName?: string | null;
        customerPhone?: string | null;
        role?: string;
      };
    }>(
      '/auth/account-credentials',
      {
        method: 'PATCH',
        body: payload,
        token,
        defaultErrorMessage: 'Error al actualizar tus credenciales.',
      },
    );
  },

  getMyNotifications(token: string) {
    return apiRequest<{
      unreadCount: number;
      notifications: {
        id: string;
        title: string;
        message: string;
        type: string;
        isRead: boolean;
        orderId?: string | null;
        createdAt: string;
      }[];
    }>('/notifications/me', {
      token,
      defaultErrorMessage: 'Error al obtener tus notificaciones.',
    });
  },

  markNotificationAsRead(notificationId: string, token: string) {
    return apiRequest<{ ok: boolean }>(`/notifications/${notificationId}/read`, {
      method: 'PATCH',
      token,
      defaultErrorMessage: 'No se pudo marcar la notificación como leída.',
    });
  },

  markAllNotificationsAsRead(token: string) {
    return apiRequest<{ ok: boolean }>('/notifications/read-all', {
      method: 'PATCH',
      token,
      defaultErrorMessage: 'No se pudieron marcar las notificaciones como leídas.',
    });
  },

  getWorkshopCleanupSummary(token: string) {
    return apiRequest<{
      completedCount: number;
      cancelledCount: number;
      releasableOrdersCount: number;
      mediaRefsCount: number;
    }>('/workshop/orders/cleanup-summary', {
      token,
      defaultErrorMessage: 'Error al consultar historial liberable.',
    });
  },

  cleanupWorkshopHistory(
    scope: 'COMPLETED' | 'CANCELLED' | 'ALL_HISTORY',
    token: string,
  ) {
    return apiRequest<{
      deletedCount: number;
      cleanedMediaCount: number;
      prunedProductsCount: number;
      message: string;
    }>(`/workshop/orders/cleanup/history?scope=${encodeURIComponent(scope)}`, {
      method: 'DELETE',
      token,
      defaultErrorMessage: 'Error al limpiar el historial de pedidos.',
    });
  },

  deleteWorkshopOrder(orderId: string, token: string) {
    return apiRequest<{
      orderNumber: string;
      deletedCount: number;
      cleanedMediaCount: number;
      prunedProductsCount: number;
      message: string;
    }>(`/workshop/orders/${encodeURIComponent(orderId)}`, {
      method: 'DELETE',
      token,
      defaultErrorMessage: 'Error al eliminar el pedido.',
    });
  },
};
