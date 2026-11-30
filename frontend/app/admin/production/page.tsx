'use client';

import React, { useEffect, useState } from 'react';
import { CheckCircle2, AlertCircle, MessageCircle, X } from 'lucide-react';
import { BrandFullScreenLoader, ConnectionFallbackCard } from '../../../components/ui/BrandStateViews';
import { generateRejectionWhatsAppLink } from '../../../lib/utils/whatsapp-link';
import { AdminTwoFactorModal, SecurityModalTab } from '../../../components/admin/modals/AdminTwoFactorModal';
import { EventsTab, ConcertEventItem } from '../../../components/admin/EventsTab';
import { CatalogTab, ProductItem } from '../../../components/admin/CatalogTab';
import { DeliveryShowcaseTab } from '../../../components/admin/DeliveryShowcaseTab';
import { ProductionQueueTable } from '../../../components/admin/ProductionQueueTable';
import { UsersRolesTab } from '../../../components/admin/UsersRolesTab';
import { ProductRequestsTab } from '../../../features/requests/components/ProductRequestsTab';
import { AdminHeaderAndTabs } from '../../../features/production/components/AdminHeaderAndTabs';
import { AdminStockTabContent, AdminAttributesTabContent } from '../../../features/production/components/AdminStockAndAttributesSections';
import { AdminModalsManager } from '../../../features/production/components/AdminModalsManager';
import { useAdminProduction } from '../../../features/production/hooks/useAdminProduction';
import { logout } from '../../../lib/auth/session';
import { API_BASE } from '../../../lib/api';

export default function AdminProductionPage() {
  const {
    router,
    activeTab,
    setActiveTab,
    stockRefreshTick,
    setStockRefreshTick,
    events,
    products,
    queue,
    setQueue,
    pendingRequestsCount,
    setPendingRequestsCount,
    loading,
    error,
    feedback,
    setFeedback,
    authToken,
    userRole,
    updatingOrderId,
    showEventModal,
    setShowEventModal,
    showProductModal,
    setShowProductModal,
    showReplenishModal,
    setShowReplenishModal,
    prefilledBatchData,
    setPrefilledBatchData,
    productToDelete,
    setProductToDelete,
    deletingProduct,
    eventToDelete,
    setEventToDelete,
    deletingEvent,
    orderToCancel,
    setOrderToCancel,
    cancellingOrder,
    selectedTechnicalItem,
    setSelectedTechnicalItem,
    selectedReceiptItem,
    setSelectedReceiptItem,
    selectedArtItem,
    setSelectedArtItem,
    cancelledNotificationTarget,
    setCancelledNotificationTarget,
    loadAllAdminData,
    handleDeleteEvent,
    handleDeleteProduct,
    handleUpdateProductDiscount,
    updatingDiscountId,
    handleCancelOrder,
    handleStartProductionWithStockDeduction,
    handleViewArtPresignedUrl,
    handleAdvanceStatus,
    exportSalesDatasetJSON,
  } = useAdminProduction();
  const [securityModalTab, setSecurityModalTab] = useState<SecurityModalTab | null>(null);
  const [productToEdit, setProductToEdit] = useState<ProductItem | null>(null);
  const [eventToEdit, setEventToEdit] = useState<ConcertEventItem | null>(null);

  useEffect(() => {
    if (!feedback || (cancelledNotificationTarget && feedback.type === 'success')) return;
    const timer = setTimeout(() => setFeedback(null), 5000);
    return () => clearTimeout(timer);
  }, [feedback, cancelledNotificationTarget, setFeedback]);

  const dismissFeedback = () => {
    setFeedback(null);
    setCancelledNotificationTarget(null);
  };

  return (
    <div className="min-h-screen bg-white text-[#121212] font-sans selection:bg-neutral-900 selection:text-white flex flex-col justify-between">
      <AdminHeaderAndTabs
        activeTab={activeTab}
        userRole={userRole}
        eventsCount={events.length}
        productsCount={products.length}
        queueCount={queue.length}
        pendingRequestsCount={pendingRequestsCount}
        onSelectTab={(tab) => {
          setActiveTab(tab);
          setFeedback(null);
        }}
        onRefreshAll={() => {
          setStockRefreshTick((prev) => prev + 1);
          loadAllAdminData(authToken);
        }}
        onOpenCredentials={() => setSecurityModalTab('credentials')}
        onOpenTwoFactor={() => setSecurityModalTab('2fa')}
        onLogout={() => {
          logout();
          router.replace('/login');
        }}
        onLogoClick={() => router.push('/admin/production')}
      />

      <main className="max-w-7xl mx-auto px-6 lg:px-12 py-8 space-y-8 flex-1 w-full min-w-0">
        {error && (
          <ConnectionFallbackCard
            title="Error al cargar la consola del taller"
            description={error}
            onRetry={() => loadAllAdminData(authToken)}
          />
        )}

        {loading ? (
          <div className="min-h-[600px] border border-[#e8e8e8] bg-white rounded-3xl p-6 lg:p-8 shadow-sm flex items-center justify-center">
            <BrandFullScreenLoader label="Cargando módulos del taller..." compact />
          </div>
        ) : (
          <div className="min-h-[600px] w-full">
            {activeTab === 'events' && (
              <EventsTab
                events={events}
                onOpenCreateModal={() => {
                  setEventToEdit(null);
                  setShowEventModal(true);
                }}
                onSelectEditEvent={(evt) => setEventToEdit(evt)}
                onSelectDeleteEvent={(evt) => setEventToDelete(evt)}
              />
            )}
            {activeTab === 'catalog' && (
              <CatalogTab
                products={products}
                updatingDiscountId={updatingDiscountId}
                onOpenCreateModal={() => {
                  setProductToEdit(null);
                  setShowProductModal(true);
                }}
                onSelectEditProduct={(prod) => setProductToEdit(prod)}
                onSelectDeleteProduct={(prod) => setProductToDelete(prod)}
                onUpdateDiscount={handleUpdateProductDiscount}
              />
            )}
            {activeTab === 'production' && (
              <ProductionQueueTable
                queue={queue}
                updatingOrderId={updatingOrderId}
                onAdvanceStatus={handleAdvanceStatus}
                onStartProductionWithStockDeduction={handleStartProductionWithStockDeduction}
                onSelectCancelOrder={(ord) => setOrderToCancel(ord)}
                onViewArtPresignedUrl={handleViewArtPresignedUrl}
                onOpenTechnicalSheet={(item) => setSelectedTechnicalItem(item)}
                onOpenReceiptViewer={(item) => setSelectedReceiptItem(item)}
                onExportJSON={exportSalesDatasetJSON}
              />
            )}
            {activeTab === 'stock' && (
              <AdminStockTabContent
                apiBase={API_BASE}
                authToken={authToken}
                refreshSignal={stockRefreshTick}
                events={events}
                onOpenRegisterBatchModal={() => {
                  setPrefilledBatchData(null);
                  setShowReplenishModal(true);
                }}
                onAutoFillBatchModal={(prefill) => {
                  setPrefilledBatchData(prefill);
                  setShowReplenishModal(true);
                }}
              />
            )}
            {activeTab === 'attributes' && <AdminAttributesTabContent authToken={authToken} />}
            {activeTab === 'deliveries' && <DeliveryShowcaseTab authToken={authToken} onFeedback={setFeedback} />}
            {activeTab === 'users' && userRole === 'ADMIN' && <UsersRolesTab authToken={authToken} />}
            {activeTab === 'requests' && userRole === 'ADMIN' && <ProductRequestsTab authToken={authToken} onPendingCountChange={setPendingRequestsCount} />}
          </div>
        )}
      </main>

      <AdminModalsManager
        apiBase={API_BASE}
        authToken={authToken}
        updatingOrderId={updatingOrderId}
        selectedTechnicalItem={selectedTechnicalItem}
        selectedReceiptItem={selectedReceiptItem}
        selectedArtItem={selectedArtItem}
        orderToCancel={orderToCancel}
        cancellingOrder={cancellingOrder}
        showReplenishModal={showReplenishModal}
        prefilledBatchData={prefilledBatchData}
        productToDelete={productToDelete}
        deletingProduct={deletingProduct}
        eventToDelete={eventToDelete}
        deletingEvent={deletingEvent}
        showEventModal={showEventModal}
        eventToEdit={eventToEdit}
        showProductModal={showProductModal}
        productToEdit={productToEdit}
        onCloseTechnicalItem={() => setSelectedTechnicalItem(null)}
        onCloseReceiptItem={() => setSelectedReceiptItem(null)}
        onCloseArtItem={() => setSelectedArtItem(null)}
        onCloseCancelOrder={() => setOrderToCancel(null)}
        onCloseReplenishModal={() => { setShowReplenishModal(false); setPrefilledBatchData(null); }}
        onCloseDeleteProduct={() => setProductToDelete(null)}
        onCloseDeleteEvent={() => setEventToDelete(null)}
        onCloseEventModal={() => { setShowEventModal(false); setEventToEdit(null); }}
        onCloseProductModal={() => { setShowProductModal(false); setProductToEdit(null); }}
        onApproveAndStartProduction={handleStartProductionWithStockDeduction}
        onSelectCancelOrder={(ord) => setOrderToCancel(ord)}
        onReceiptImageUpdated={(orderId, newDataUrl) => {
          setQueue((prev) => prev.map((q) => (q.orderId === orderId ? { ...q, receiptUrl: newDataUrl } : q)));
          setSelectedReceiptItem((prev) => (prev ? { ...prev, receiptUrl: newDataUrl } : null));
        }}
        onConfirmCancelOrder={handleCancelOrder}
        onConfirmDeleteProduct={handleDeleteProduct}
        onConfirmDeleteEvent={handleDeleteEvent}
        onReplenishSuccess={(message) => { setFeedback({ type: 'success', text: message }); setPrefilledBatchData(null); setStockRefreshTick((prev) => prev + 1); }}
        onEventCreatedSuccess={() => { setFeedback({ type: 'success', text: eventToEdit ? 'Evento actualizado correctamente.' : 'Evento registrado exitosamente.' }); setEventToEdit(null); loadAllAdminData(authToken); }}
        onProductCreatedSuccess={(productName, isEdit) => {
          setFeedback({
            type: 'success',
            text: isEdit
              ? `Prenda '${productName}' actualizada correctamente.`
              : `Prenda '${productName}' publicada exitosamente en el catálogo.`,
          });
          setProductToEdit(null);
          loadAllAdminData(authToken);
        }}
      />

      {securityModalTab && authToken && (
        <AdminTwoFactorModal authToken={authToken} initialTab={securityModalTab} onClose={() => setSecurityModalTab(null)} onCredentialsUpdated={(text) => setFeedback({ type: 'success', text })} />
      )}

      {feedback && (
        <div
          role="status"
          className={`fixed bottom-6 right-6 z-50 max-w-md w-[calc(100vw-3rem)] p-4 border text-xs font-semibold flex flex-col gap-3 rounded-2xl shadow-xl ${
            feedback.type === 'success'
              ? 'bg-emerald-50 border-emerald-300 text-emerald-900'
              : 'bg-red-50 border-red-300 text-red-900'
          }`}
        >
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-start gap-2.5">
              {feedback.type === 'success' ? (
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
              ) : (
                <AlertCircle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
              )}
              <span className="leading-relaxed">{feedback.text}</span>
            </div>
            <button
              type="button"
              onClick={dismissFeedback}
              aria-label="Cerrar notificación"
              className="p-1 rounded-full text-neutral-500 hover:text-neutral-900 hover:bg-black/5 transition shrink-0 cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
          {cancelledNotificationTarget && feedback.type === 'success' && (
            <a
              href={generateRejectionWhatsAppLink(cancelledNotificationTarget)}
              target="_blank"
              rel="noopener noreferrer"
              className="h-9 px-4 rounded-full bg-[#121212] hover:bg-[#262626] text-white text-xs font-semibold inline-flex items-center justify-center gap-2 whitespace-nowrap transition self-start"
            >
              <MessageCircle className="w-3.5 h-3.5 text-[#E6C987]" />
              <span>Avisar por WhatsApp ({cancelledNotificationTarget.customerPhone})</span>
            </a>
          )}
        </div>
      )}

      <footer className="border-t border-[#e8e8e8] bg-[#fbfbfb] py-8 text-center text-[11px] text-neutral-400 font-sans">
        © 2026 AMIAS. Todos los derechos reservados. Lima, Perú.
      </footer>
    </div>
  );
}
