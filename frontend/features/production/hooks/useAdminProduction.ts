'use client';

import { useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { ConcertEventItem } from '../../../components/admin/EventsTab';
import { ProductItem } from '../../../components/admin/CatalogTab';
import { QueueItem } from '../../../components/admin/ProductionQueueTable';
import { DtfArtworkModalData } from '../../../components/admin/modals/DtfArtworkViewerModal';
import { AdminTabKey } from '../components/AdminHeaderAndTabs';
import { catalogApi, fetchAdminProductRequests, inventoryApi, ordersApi } from '../../../lib/api';
import { getErrorMessage } from '../../../lib/utils/error-message';
import { AUTH_CHANGE_EVENT } from '../../../lib/auth/session';
import { PrefilledBatchData, triggerSalesDatasetJsonDownload } from '../../inventory/types/batch.types';

const ORDER_STAGE_LABELS: Record<string, string> = {
  IN_CUTTING: 'Corte y Confección',
  DTF_PRINTING: 'Estampado DTF',
  READY: 'Listo en Taller',
  COMPLETED: 'En Camino / Despachado',
};
const VALID_ADMIN_TABS: AdminTabKey[] = ['events', 'catalog', 'production', 'stock', 'attributes', 'users', 'requests', 'deliveries'];

export function useAdminProduction() {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<AdminTabKey>('events');
  const [stockRefreshTick, setStockRefreshTick] = useState(0);

  const [events, setEvents] = useState<ConcertEventItem[]>([]);
  const [products, setProducts] = useState<ProductItem[]>([]);
  const [queue, setQueue] = useState<QueueItem[]>([]);
  const [pendingRequestsCount, setPendingRequestsCount] = useState(0);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [authToken, setAuthToken] = useState('');
  const [userRole, setUserRole] = useState('');
  const [updatingOrderId, setUpdatingOrderId] = useState<string | null>(null);

  const [showEventModal, setShowEventModal] = useState(false);
  const [showProductModal, setShowProductModal] = useState(false);
  const [showReplenishModal, setShowReplenishModal] = useState(false);
  const [prefilledBatchData, setPrefilledBatchData] = useState<PrefilledBatchData | null>(null);
  const [productToDelete, setProductToDelete] = useState<ProductItem | null>(null);
  const [deletingProduct, setDeletingProduct] = useState(false);
  const [updatingDiscountId, setUpdatingDiscountId] = useState<string | null>(null);
  const [eventToDelete, setEventToDelete] = useState<ConcertEventItem | null>(null);
  const [deletingEvent, setDeletingEvent] = useState(false);

  const [orderToCancel, setOrderToCancel] = useState<{ orderId: string; orderNumber: string } | null>(null);
  const [cancellingOrder, setCancellingOrder] = useState(false);
  const [orderToDelete, setOrderToDelete] = useState<{ orderId: string; orderNumber: string } | null>(null);
  const [deletingOrder, setDeletingOrder] = useState(false);
  const [showCleanupModal, setShowCleanupModal] = useState(false);
  const [selectedTechnicalItem, setSelectedTechnicalItem] = useState<QueueItem | null>(null);
  const [selectedReceiptItem, setSelectedReceiptItem] = useState<QueueItem | null>(null);
  const [selectedArtItem, setSelectedArtItem] = useState<DtfArtworkModalData | null>(null);
  const hasLoadedOnceRef = useRef(false);
  const [cancelledNotificationTarget, setCancelledNotificationTarget] = useState<{
    orderNumber: string;
    customerName: string;
    customerPhone: string;
    reason: string;
  } | null>(null);

  const loadAllAdminData = async (token: string, roleParam?: string) => {
    try {
      if (!hasLoadedOnceRef.current) setLoading(true);
      setError(null);
      const role = roleParam || userRole || (typeof window !== 'undefined' ? localStorage.getItem('user_role') || '' : '');
      const [eventsData, productsData, queueData, reqData] = await Promise.all([
        catalogApi.getConcertEvents().catch(() => []),
        catalogApi.getProducts().catch(() => []),
        ordersApi.getWorkshopPriorityQueue(token).catch(() => []),
        role === 'ADMIN' ? fetchAdminProductRequests(token).catch(() => ({ pendingCount: 0 })) : Promise.resolve({ pendingCount: 0 }),
      ]);
      setEvents(eventsData);
      setProducts(productsData);
      setQueue(queueData);
      setPendingRequestsCount(reqData?.pendingCount || 0);
      hasLoadedOnceRef.current = true;
    } catch (err: unknown) {
      setError(getErrorMessage(err, 'Error al cargar datos del panel operativo.'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const onAuthSync = () => {
      const next = localStorage.getItem('access_token') || '';
      if (next) setAuthToken(next);
    };
    window.addEventListener(AUTH_CHANGE_EVENT, onAuthSync);
    return () => window.removeEventListener(AUTH_CHANGE_EVENT, onAuthSync);
  }, []);

  useEffect(() => {
    const savedToken = localStorage.getItem('access_token') || '';
    const savedRole = localStorage.getItem('user_role') || '';

    const isStaff = savedRole === 'ADMIN' || savedRole === 'OPERARIO';
    if (!savedToken || !isStaff) {
      router.replace('/login');
      return;
    }

    setUserRole(savedRole);
    const params = typeof window !== 'undefined' ? new URLSearchParams(window.location.search) : null;
    const tabParam = params?.get('tab');

    if (savedRole === 'OPERARIO') {
      setActiveTab(tabParam === 'stock' ? 'stock' : 'production');
    } else if (tabParam && VALID_ADMIN_TABS.includes(tabParam as AdminTabKey)) {
      setActiveTab(tabParam as AdminTabKey);
    }

    setAuthToken(savedToken);
    loadAllAdminData(savedToken, savedRole);
  }, []);

  const handleDeleteEvent = async () => {
    if (!eventToDelete) return;
    try {
      setDeletingEvent(true);
      setFeedback(null);
      await catalogApi.deleteConcertEvent(eventToDelete.id, authToken);
      setFeedback({ type: 'success', text: `Evento '${eventToDelete.name}' eliminado correctamente.` });
      setEventToDelete(null);
      await loadAllAdminData(authToken);
    } catch (err: unknown) {
      setFeedback({ type: 'error', text: getErrorMessage(err, 'No se pudo eliminar el concierto.') });
    } finally {
      setDeletingEvent(false);
    }
  };

  const handleDeleteProduct = async () => {
    if (!productToDelete) return;
    try {
      setDeletingProduct(true);
      setFeedback(null);
      const res = await catalogApi.deleteProduct(productToDelete.id, authToken);
      setFeedback({
        type: 'success',
        text: res?.message || `¡Prenda '${productToDelete.name}' retirada correctamente del catálogo!`,
      });
      setProductToDelete(null);
      await loadAllAdminData(authToken);
    } catch (err: unknown) {
      setFeedback({ type: 'error', text: getErrorMessage(err, 'No se pudo eliminar la prenda.') });
    } finally {
      setDeletingProduct(false);
    }
  };

  const handleUpdateProductDiscount = async (productId: string, discountInput: number | { discountPercent?: number; promotionalPrice?: number | null }) => {
    try {
      setUpdatingDiscountId(productId);
      setFeedback(null);
      const res = await catalogApi.updateProductDiscount(productId, discountInput, authToken);
      if (res?.product) setProducts((prev) => prev.map((p) => (p.id === productId ? res.product : p)));
      else await loadAllAdminData(authToken);
      setFeedback({ type: 'success', text: res.message });
    } catch (err: unknown) {
      setFeedback({ type: 'error', text: getErrorMessage(err, 'No se pudo actualizar el descuento.') });
    } finally {
      setUpdatingDiscountId(null);
    }
  };

  const handleCancelOrder = async (reason: string) => {
    if (!orderToCancel) return;
    const matchedOrder = queue.find((q) => q.orderId === orderToCancel.orderId);
    try {
      setCancellingOrder(true);
      setFeedback(null);
      setCancelledNotificationTarget(null);
      await ordersApi.updateOrderStatus(orderToCancel.orderId, 'CANCELLED', authToken, reason);
      setFeedback({ type: 'success', text: `Pedido ${orderToCancel.orderNumber} cancelado. Se registró el motivo y se notificó al portal del cliente.` });
      if (matchedOrder?.customerPhone) {
        setCancelledNotificationTarget({ orderNumber: orderToCancel.orderNumber, customerName: matchedOrder.customerName, customerPhone: matchedOrder.customerPhone, reason });
      }
      setOrderToCancel(null);
      await loadAllAdminData(authToken);
    } catch (err: unknown) {
      setOrderToCancel(null);
      setFeedback({ type: 'error', text: getErrorMessage(err, 'No se pudo cancelar el pedido.') });
    } finally {
      setCancellingOrder(false);
    }
  };

  const handleDeleteOrder = async () => {
    if (!orderToDelete) return;
    try {
      setDeletingOrder(true);
      setFeedback(null);
      const res = await ordersApi.deleteWorkshopOrder(orderToDelete.orderId, authToken);
      setFeedback({ type: 'success', text: res?.message || `Pedido ${orderToDelete.orderNumber} eliminado.` });
      setOrderToDelete(null);
      await loadAllAdminData(authToken);
    } catch (err: unknown) {
      setOrderToDelete(null);
      setFeedback({ type: 'error', text: getErrorMessage(err, 'No se pudo eliminar el pedido.') });
    } finally {
      setDeletingOrder(false);
    }
  };

  const handleStartProductionWithStockDeduction = async (orderId: string) => {
    setFeedback(null);
    try {
      setUpdatingOrderId(orderId);
      const res = await ordersApi.startProduction(orderId, authToken);
      const resultStatus = res?.order?.status;
      setFeedback({
        type: 'success',
        text:
          resultStatus === 'READY'
            ? 'Pedido aprobado y marcado como Listo para Envío (entrega en 2 días). Cliente notificado.'
            : 'Pedido aprobado e inicio de confección registrado (se entregará 2 días después de Listo para Envío). Cliente notificado.',
      });
      setStockRefreshTick((prev) => prev + 1);
      await loadAllAdminData(authToken);
    } catch (err: unknown) {
      setFeedback({ type: 'error', text: getErrorMessage(err, 'No se pudo iniciar la confección ni descontar el stock.') });
    } finally {
      setUpdatingOrderId(null);
    }
  };

  const handleViewArtPresignedUrl = async (orderId: string, itemId: string) => {
    try {
      const data = await ordersApi.getArtPresignedUrl(orderId, itemId, authToken);
      if (data) setSelectedArtItem(data);
    } catch (err: unknown) {
      setFeedback({ type: 'error', text: getErrorMessage(err, 'No se pudo abrir el arte de estampado.') });
    }
  };

  const handleAdvanceStatus = async (orderId: string, currentStatus: string, isCatalogDirect?: boolean) => {
    const nextMap: Record<string, string> = { CONFIRMED: 'IN_CUTTING', IN_CUTTING: 'DTF_PRINTING', DTF_PRINTING: 'READY', READY: 'COMPLETED' };
    const nextStatus =
      isCatalogDirect && (currentStatus === 'IN_CUTTING' || currentStatus === 'DTF_PRINTING')
        ? 'READY'
        : nextMap[currentStatus] || 'IN_CUTTING';
    try {
      setUpdatingOrderId(orderId);
      setFeedback(null);
      await ordersApi.updateOrderStatus(orderId, nextStatus, authToken);
      setFeedback({
        type: 'success',
        text:
          nextStatus === 'READY'
            ? 'Pedido marcado como Listo para Envío (entrega en 2 días). Cliente notificado.'
            : `Estado del pedido actualizado a: ${ORDER_STAGE_LABELS[nextStatus] || nextStatus}.`,
      });
      await loadAllAdminData(authToken);
    } catch (err: unknown) {
      setFeedback({ type: 'error', text: getErrorMessage(err, 'No se pudo actualizar el estado del pedido.') });
    } finally {
      setUpdatingOrderId(null);
    }
  };

  const exportSalesDatasetJSON = async () => {
    try {
      const dataset = await inventoryApi.exportSalesDataset(authToken);
      triggerSalesDatasetJsonDownload(dataset, 'amias_sales_dataset.json');
      setFeedback({ type: 'success', text: 'Archivo "amias_sales_dataset.json" exportado correctamente.' });
    } catch {
      triggerSalesDatasetJsonDownload({ datasetName: 'amias_sales_dataset', exportedAt: new Date().toISOString(), records: queue }, 'amias_sales_dataset.json');
    }
  };

  return {
    router, activeTab, setActiveTab, stockRefreshTick, setStockRefreshTick, events, products, queue, setQueue,
    pendingRequestsCount, setPendingRequestsCount, loading, error, feedback, setFeedback, authToken, userRole,
    updatingOrderId, showEventModal, setShowEventModal, showProductModal, setShowProductModal,
    showReplenishModal, setShowReplenishModal, prefilledBatchData, setPrefilledBatchData,
    productToDelete, setProductToDelete, deletingProduct, eventToDelete, setEventToDelete, deletingEvent,
    orderToCancel, setOrderToCancel, cancellingOrder, orderToDelete, setOrderToDelete, deletingOrder,
    showCleanupModal, setShowCleanupModal, selectedTechnicalItem, setSelectedTechnicalItem,
    selectedReceiptItem, setSelectedReceiptItem, selectedArtItem, setSelectedArtItem,
    cancelledNotificationTarget, setCancelledNotificationTarget, loadAllAdminData,
    handleDeleteEvent, handleDeleteProduct, handleUpdateProductDiscount, updatingDiscountId,
    handleCancelOrder, handleDeleteOrder, handleStartProductionWithStockDeduction, handleViewArtPresignedUrl,
    handleAdvanceStatus, exportSalesDatasetJSON,
  };
}
