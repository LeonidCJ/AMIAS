import { apiRequest } from './http-client';

export const paymentsApi = {
  uploadReceipt(file: File, orderId: string, operationCode: string) {
    const formData = new FormData();
    formData.append('file', file);
    formData.append('orderId', orderId);
    formData.append('operationCode', operationCode.trim());

    return apiRequest<{
      message: string;
      receipt: {
        id: string;
        orderId: string;
        operationCode: string;
        fileHash: string;
        receiptUrl: string;
        createdAt: string;
      };
    }>('/payments/upload-receipt', {
      method: 'POST',
      body: formData,
      defaultErrorMessage: 'Error al validar el comprobante de pago.',
    });
  },

  getOrderReceiptImage(orderId: string, token: string) {
    return apiRequest<{
      receiptUrl: string;
      operationCode: string;
      fileHash: string;
      createdAt: string;
    }>(`/payments/orders/${orderId}/receipt-image`, {
      token,
      defaultErrorMessage: 'No se pudo cargar la imagen del comprobante.',
    });
  },

  attachOrderReceiptImage(orderId: string, file: File) {
    const formData = new FormData();
    formData.append('file', file);

    return apiRequest<{ message: string; receiptUrl: string }>(
      `/payments/orders/${orderId}/receipt-image`,
      {
        method: 'PATCH',
        body: formData,
        defaultErrorMessage: 'Error al actualizar la imagen del voucher.',
      },
    );
  },
};
