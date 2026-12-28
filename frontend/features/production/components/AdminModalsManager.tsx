'use client';

import React from 'react';
import { ConcertEventItem } from '../../../components/admin/EventsTab';
import { ProductItem } from '../../../components/admin/CatalogTab';
import { QueueItem } from '../../../components/admin/ProductionQueueTable';
import { CreateEventModal } from '../../../components/admin/modals/CreateEventModal';
import { CreateProductModal, ProductModalTab } from '../../../components/admin/modals/CreateProductModal';
import { ConfirmDeleteModal } from '../../../components/admin/modals/ConfirmDeleteModal';
import { ConfirmCancelOrderModal } from '../../../components/admin/modals/ConfirmCancelOrderModal';
import { RegisterBatchModal } from '../../../components/admin/modals/RegisterBatchModal';
import { TechnicalSheetModal } from '../../../components/admin/modals/TechnicalSheetModal';
import { ReceiptViewerModal } from '../../../components/admin/modals/ReceiptViewerModal';
import { DtfArtworkViewerModal, DtfArtworkModalData } from '../../../components/admin/modals/DtfArtworkViewerModal';
import { OrderCleanupModal } from '../../../components/admin/modals/OrderCleanupModal';
import { PrefilledBatchData } from '../../inventory/types/batch.types';

export interface AdminModalsManagerProps {
  apiBase: string;
  authToken: string;
  updatingOrderId: string | null;
  selectedTechnicalItem: QueueItem | null;
  selectedReceiptItem: QueueItem | null;
  selectedArtItem?: DtfArtworkModalData | null;
  orderToCancel: { orderId: string; orderNumber: string } | null;
  cancellingOrder: boolean;
  orderToDelete?: { orderId: string; orderNumber: string } | null;
  deletingOrder?: boolean;
  showCleanupModal?: boolean;
  showReplenishModal: boolean;
  prefilledBatchData?: PrefilledBatchData | null;
  productToDelete: ProductItem | null;
  deletingProduct: boolean;
  eventToDelete: ConcertEventItem | null;
  deletingEvent: boolean;
  showEventModal: boolean;
  eventToEdit?: ConcertEventItem | null;
  showProductModal: boolean;
  productToEdit?: ProductItem | null;
  productModalTab?: ProductModalTab;
  onCloseTechnicalItem: () => void;
  onCloseReceiptItem: () => void;
  onCloseArtItem?: () => void;
  onCloseCancelOrder: () => void;
  onCloseDeleteOrder?: () => void;
  onCloseCleanupModal?: () => void;
  onCloseReplenishModal: () => void;
  onCloseDeleteProduct: () => void;
  onCloseDeleteEvent: () => void;
  onCloseEventModal: () => void;
  onCloseProductModal: () => void;
  onApproveAndStartProduction: (orderId: string) => void;
  onSelectCancelOrder: (ord: { orderId: string; orderNumber: string }) => void;
  onReceiptImageUpdated: (orderId: string, newDataUrl: string) => void;
  onConfirmCancelOrder: (reason: string) => void;
  onConfirmDeleteOrder?: () => void;
  onCleanupOrdersSuccess?: (message: string) => void;
  onConfirmDeleteProduct: () => void;
  onConfirmDeleteEvent: () => void;
  onReplenishSuccess: (message: string) => void;
  onEventCreatedSuccess: () => void;
  onProductCreatedSuccess: (productName: string, isEdit?: boolean) => void;
}

export const AdminModalsManager: React.FC<AdminModalsManagerProps> = ({
  apiBase,
  authToken,
  updatingOrderId,
  selectedTechnicalItem,
  selectedReceiptItem,
  selectedArtItem,
  orderToCancel,
  cancellingOrder,
  orderToDelete,
  deletingOrder = false,
  showCleanupModal = false,
  showReplenishModal,
  prefilledBatchData,
  productToDelete,
  deletingProduct,
  eventToDelete,
  deletingEvent,
  showEventModal,
  eventToEdit,
  showProductModal,
  productToEdit,
  productModalTab = 'details',
  onCloseTechnicalItem,
  onCloseReceiptItem,
  onCloseArtItem,
  onCloseCancelOrder,
  onCloseDeleteOrder,
  onCloseCleanupModal,
  onCloseReplenishModal,
  onCloseDeleteProduct,
  onCloseDeleteEvent,
  onCloseEventModal,
  onCloseProductModal,
  onApproveAndStartProduction,
  onSelectCancelOrder,
  onReceiptImageUpdated,
  onConfirmCancelOrder,
  onConfirmDeleteOrder,
  onCleanupOrdersSuccess,
  onConfirmDeleteProduct,
  onConfirmDeleteEvent,
  onReplenishSuccess,
  onEventCreatedSuccess,
  onProductCreatedSuccess,
}) => {
  return (
    <>
      {selectedTechnicalItem && (
        <TechnicalSheetModal item={selectedTechnicalItem} onClose={onCloseTechnicalItem} />
      )}
      {selectedArtItem && onCloseArtItem && (
        <DtfArtworkViewerModal artwork={selectedArtItem} onClose={onCloseArtItem} />
      )}
      {selectedReceiptItem && (
        <ReceiptViewerModal
          item={selectedReceiptItem}
          apiBase={apiBase}
          authToken={authToken}
          isUpdating={updatingOrderId === selectedReceiptItem.orderId}
          onApproveAndStartProduction={onApproveAndStartProduction}
          onRejectOrder={onSelectCancelOrder}
          onReceiptImageUpdated={onReceiptImageUpdated}
          onClose={onCloseReceiptItem}
        />
      )}
      {orderToCancel && (
        <ConfirmCancelOrderModal
          orderNumber={orderToCancel.orderNumber}
          isCancelling={cancellingOrder}
          onConfirm={onConfirmCancelOrder}
          onClose={onCloseCancelOrder}
        />
      )}
      {orderToDelete && onConfirmDeleteOrder && onCloseDeleteOrder && (
        <ConfirmDeleteModal
          title="¿Eliminar Pedido Entregado?"
          itemName={orderToDelete.orderNumber}
          description="¿Deseas eliminar permanentemente del historial el pedido"
          confirmButtonText="Sí, Eliminar Pedido"
          isDeleting={deletingOrder}
          onConfirm={onConfirmDeleteOrder}
          onCancel={onCloseDeleteOrder}
        />
      )}
      {showCleanupModal && onCloseCleanupModal && onCleanupOrdersSuccess && (
        <OrderCleanupModal
          authToken={authToken}
          onSuccess={onCleanupOrdersSuccess}
          onClose={onCloseCleanupModal}
        />
      )}
      {showReplenishModal && (
        <RegisterBatchModal
          authToken={authToken}
          apiBase={apiBase}
          initialBatchData={prefilledBatchData}
          onSuccess={onReplenishSuccess}
          onClose={onCloseReplenishModal}
        />
      )}
      {productToDelete && (
        <ConfirmDeleteModal
          title="¿Quitar Prenda del Catálogo?"
          itemName={productToDelete.name}
          description="¿Estás seguro de que deseas eliminar la prenda"
          confirmButtonText="Sí, Quitar Prenda"
          isDeleting={deletingProduct}
          onConfirm={onConfirmDeleteProduct}
          onCancel={onCloseDeleteProduct}
        />
      )}
      {eventToDelete && (
        <ConfirmDeleteModal
          title="¿Quitar Evento del Sistema?"
          itemName={eventToDelete.name}
          description="¿Estás seguro de que deseas eliminar el evento"
          confirmButtonText="Sí, Quitar Evento"
          isDeleting={deletingEvent}
          onConfirm={onConfirmDeleteEvent}
          onCancel={onCloseDeleteEvent}
        />
      )}
      {(showEventModal || eventToEdit) && (
        <CreateEventModal
          authToken={authToken}
          apiBase={apiBase}
          initialEvent={eventToEdit}
          onSuccess={onEventCreatedSuccess}
          onClose={onCloseEventModal}
        />
      )}
      {(showProductModal || productToEdit) && (
        <CreateProductModal
          authToken={authToken}
          apiBase={apiBase}
          initialProduct={productToEdit}
          initialTab={productModalTab}
          onSuccess={onProductCreatedSuccess}
          onClose={onCloseProductModal}
        />
      )}
    </>
  );
};
