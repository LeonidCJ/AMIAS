import React from 'react';
import { InventoryMonitorTab } from '../../../components/admin/InventoryMonitorTab';
import {
  ConcertDeficitPredictorSection,
  ConcertEventSelectorOption,
} from '../../inventory/components/ConcertDeficitPredictorSection';
import { SalesSnapshotsCalibrationSection } from '../../inventory/components/SalesSnapshotsCalibrationSection';
import { PrefilledBatchData } from '../../inventory/types/batch.types';
import { TextileAttributesCrudPanel } from '../../master-data/components/TextileAttributesCrudPanel';

interface AdminStockTabContentProps {
  apiBase: string;
  authToken: string;
  refreshSignal: number;
  events?: ConcertEventSelectorOption[];
  onOpenRegisterBatchModal: () => void;
  onAutoFillBatchModal: (prefilledData: PrefilledBatchData) => void;
}

export const AdminStockTabContent: React.FC<AdminStockTabContentProps> = ({
  apiBase,
  authToken,
  refreshSignal,
  events,
  onOpenRegisterBatchModal,
  onAutoFillBatchModal,
}) => {
  return (
    <section className="space-y-6">
      <ConcertDeficitPredictorSection
        authToken={authToken}
        refreshSignal={refreshSignal}
        initialEvents={events}
        onAutoFillBatch={onAutoFillBatchModal}
      />

      <SalesSnapshotsCalibrationSection
        authToken={authToken}
        refreshSignal={refreshSignal}
        initialEvents={events}
      />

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
