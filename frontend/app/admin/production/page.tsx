'use client';

import React, { useEffect, useState } from 'react';
import { AdminWorkspaceSkeleton, ConnectionFallbackCard } from '../../../components/ui/BrandStateViews';
import { AdminTwoFactorModal, SecurityModalTab } from '../../../components/admin/modals/AdminTwoFactorModal';
import { EventsTab, ConcertEventItem } from '../../../components/admin/EventsTab';
import { CatalogTab, ProductItem } from '../../../components/admin/CatalogTab';
import { DeliveryShowcaseTab } from '../../../components/admin/DeliveryShowcaseTab';
import { ProductionQueueTable } from '../../../components/admin/ProductionQueueTable';
import { UsersRolesTab } from '../../../components/admin/UsersRolesTab';
import { ProductRequestsTab } from '../../../features/requests/components/ProductRequestsTab';
import { FinanceDashboardTab } from '../../../features/finance/components/FinanceDashboardTab';
import { AdminHeaderAndTabs } from '../../../features/production/components/AdminHeaderAndTabs';
import { AdminStockTabContent, AdminAttributesTabContent } from '../../../features/production/components/AdminStockAndAttributesSections';
import { AdminModalsManager } from '../../../features/production/components/AdminModalsManager';
import { AdminFeedbackToast } from '../../../features/production/components/AdminFeedbackToast';
import { useAdminProduction } from '../../../features/production/hooks/useAdminProduction';
import { logout } from '../../../lib/auth/session';
import { ADMIN_STOCK_ENABLED } from '../../../lib/config/admin-features';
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
    orderToDelete,
    setOrderToDelete,
    deletingOrder,
    showCleanupModal,
    setShowCleanupModal,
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
    handleDeleteOrder,
    handleStartProductionWithStockDeduction,
    handleViewArtPresignedUrl,
    handleAdvanceStatus,
  } = useAdminProduction();
  const [securityModalTab, setSecurityModalTab] = useState<SecurityModalTab | null>(null);
  const [productToEdit, setProductToEdit] = useState<ProductItem | null>(null);
  const [productModalTab, setProductModalTab] = useState<'details' | 'photos'>('details');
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
    <div className="min-h-screen bg-white text-[#121212] font-sans selection:bg-neutral-900 selection:text-white flex flex-col justify-between overflow-x-clip">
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

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-12 py-6 sm:py-8 space-y-6 sm:space-y-8 flex-1 w-full min-w-0">
        {error && (
          <ConnectionFallbackCard
            title="Error al cargar la consola del taller"
            description={error}
            onRetry={() => loadAllAdminData(authToken)}
          />
        )}

        {loading ? (
          <AdminWorkspaceSkeleton />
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
                  setProductModalTab('details');
                  setShowProductModal(true);
                }}
                onSelectEditProduct={(prod, tab = 'details') => {
                  setProductModalTab(tab);
                  setProductToEdit(prod);
                }}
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
                onSelectDeleteOrder={userRole === 'ADMIN' ? (ord) => setOrderToDelete(ord) : undefined}
                onOpenCleanupModal={userRole === 'ADMIN' ? () => setShowCleanupModal(true) : undefined}
                onViewArtPresignedUrl={handleViewArtPresignedUrl}
                onOpenTechnicalSheet={(item) => setSelectedTechnicalItem(item)}
                onOpenReceiptViewer={(item) => setSelectedReceiptItem(item)}
              />
            )}
            {ADMIN_STOCK_ENABLED && activeTab === 'stock' && (
              <AdminStockTabContent
                apiBase={API_BASE}
                refreshSignal={stockRefreshTick}
                onOpenRegisterBatchModal={() => {
                  setPrefilledBatchData(null);
                  setShowReplenishModal(true);
                }}
              />
            )}
            {activeTab === 'finance' && userRole === 'ADMIN' && (
              <FinanceDashboardTab
                authToken={authToken}
                refreshSignal={stockRefreshTick}
                onFeedback={setFeedback}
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
        orderToDelete={orderToDelete}
        deletingOrder={deletingOrder}
        showCleanupModal={showCleanupModal}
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
        productModalTab={productModalTab}
        onCloseTechnicalItem={() => setSelectedTechnicalItem(null)}
        onCloseReceiptItem={() => setSelectedReceiptItem(null)}
        onCloseArtItem={() => setSelectedArtItem(null)}
        onCloseCancelOrder={() => setOrderToCancel(null)}
        onCloseDeleteOrder={() => setOrderToDelete(null)}
        onCloseCleanupModal={() => setShowCleanupModal(false)}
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
        onConfirmDeleteOrder={handleDeleteOrder}
        onCleanupOrdersSuccess={(msg) => {
          setShowCleanupModal(false);
          setFeedback({ type: 'success', text: msg });
          loadAllAdminData(authToken);
        }}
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
        <AdminFeedbackToast
          feedback={feedback}
          cancelledTarget={cancelledNotificationTarget}
          onDismiss={dismissFeedback}
        />
      )}

      <footer className="border-t border-[#e8e8e8] bg-[#fbfbfb] py-8 text-center text-[11px] text-neutral-400 font-sans">
        © 2026 AMIAS. Todos los derechos reservados. Lima, Perú.
      </footer>
    </div>
  );
}
