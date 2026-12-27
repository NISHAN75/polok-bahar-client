import { useState } from 'react';
import CurrentRates from '../../components/common/CurrentRates.jsx';
import LowStock from '../../components/common/LowStock.jsx';
import PageContainer from '../../components/common/PageContainer.jsx';
import PageHeader from '../../components/common/PageHeader.jsx';
import { useAuth } from '../../hooks/useAuth.js';
import { useLanguage } from '../../hooks/useLanguage.js';
import Activities from './Activities.jsx';
import InventoryPanel from './InventoryPanel.jsx';
import { CategorySales, SalesTrend } from './SalesPanels.jsx';
import { Panel, Toggle, usePanel } from './shared.jsx';
import SummaryCards from './SummaryCards.jsx';

const PERIODS = [['today', 'dashToday'], ['week', 'dash7d'], ['days30', 'dash30d'], ['month', 'dashMonth'], ['lastMonth', 'dashLastMonth'], ['year', 'dashYear']];

// What is shown follows the user's permissions; the server enforces the same rules on the data.
export default function Dashboard() {
  const { t } = useLanguage();
  const { user } = useAuth();
  const [period, setPeriod] = useState('today');
  const may = (permission) => user.permissions.includes(permission);
  const overview = usePanel('overview', { period });
  const periodLabel = t(PERIODS.find(([key]) => key === period)[1]);

  return (
    <PageContainer>
      <PageHeader title={t('dashboard')} />
      <Toggle label={t('dashFilter')} value={period} onChange={setPeriod} options={PERIODS} />
      <Panel query={overview}>{(data) => <SummaryCards data={data} period={period} periodLabel={periodLabel} />}</Panel>
      {may('sales:reports') && (
        <div className="grid gap-4 xl:grid-cols-2">
          <div className="min-w-0"><SalesTrend /></div>
          <div className="min-w-0"><CategorySales period={period} periodLabel={periodLabel} /></div>
        </div>
      )}
      {may('goldRate:view') && (
        <>
          <CurrentRates metal="gold" />
          <CurrentRates metal="silver" />
        </>
      )}
      {may('inventory:view') && (
        <>
          <LowStock />
          <InventoryPanel />
        </>
      )}
      <Activities />
    </PageContainer>
  );
}
