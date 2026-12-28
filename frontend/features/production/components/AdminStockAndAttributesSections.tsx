import React from 'react';
import { InventoryMonitorTab } from '../../../components/admin/InventoryMonitorTab';
import { TextileAttributesCrudPanel } from '../../master-data/components/TextileAttributesCrudPanel';

interface AdminStockTabContentProps {
  apiBase: string;
  refreshSignal: number;
  onOpenRegisterBatchModal: () => void;
}

export const AdminStockTabContent: React.FC<AdminStockTabContentProps> = ({
  apiBase,
  refreshSignal,
  onOpenRegisterBatchModal,
}) => {
  return (
    <section className="space-y-6">
      <InventoryMonitorTab
        apiBase={apiBase}
        refreshSignal={refreshSignal}
        onOpenRegisterBatchModal={onOpenRegisterBatchModal}
      />
    </section>
  );
};

export const AdminAttributesTabContent: React.FC<{ authToken?: string }> = ({
  authToken = '',
}) => {
  return <TextileAttributesCrudPanel authToken={authToken} />;
};
