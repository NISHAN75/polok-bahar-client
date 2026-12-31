import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Plus } from 'lucide-react';
import { useState } from 'react';
import CurrentRates from '../../components/common/CurrentRates.jsx';
import EmptyState from '../../components/common/EmptyState.jsx';
import Loading from '../../components/common/Loading.jsx';
import { MetalTabs, PURITIES_OF } from '../../components/common/Metal.jsx';
import PageContainer from '../../components/common/PageContainer.jsx';
import PageHeader from '../../components/common/PageHeader.jsx';
import Button from '../../components/ui/Button.jsx';
import Card from '../../components/ui/Card.jsx';
import Modal from '../../components/ui/Modal.jsx';
import Table from '../../components/ui/Table.jsx';
import { useAuth } from '../../hooks/useAuth.js';
import { useLanguage } from '../../hooks/useLanguage.js';
import { createGoldRate, goldRateHistory } from '../../services/goldRate.service.js';
import { formatNumber } from '../../utils/format.js';
import { unitRate } from '../../utils/goldRate.js';
import GoldRateForm from './GoldRateForm.jsx';

export default function GoldRates() {
  const { t, language } = useLanguage();
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const [filters, setFilters] = useState({ metal: 'gold', purity: '', page: 1 });
  const [adding, setAdding] = useState(false);
  const [saved, setSaved] = useState(false);
  const query = useQuery({ queryKey: ['goldRates', 'history', filters], queryFn: () => goldRateHistory(filters), placeholderData: keepPreviousData, retry: false });
  const mutation = useMutation({
    mutationFn: createGoldRate,
    onSuccess: () => { setAdding(false); setSaved(true); return queryClient.invalidateQueries({ queryKey: ['goldRates'] }); },
  });
  const locale = language === 'bn' ? 'bn-BD' : 'en-GB';
  const pages = query.data?.pagination.pages;
  const n = (value) => formatNumber(value, language);
  const columns = ['effectiveDate', 'purity', 'ratePerBhori', 'perAna', 'perRoti', 'perPoint', 'enteredBy', 'enteredAt'].map((key) => ({ key, label: t(key) }));
  const rows = (query.data?.data ?? []).map((r) => ({
    id: r._id,
    effectiveDate: <>{new Date(r.effectiveDate).toLocaleDateString(locale, { timeZone: 'UTC' })}
      {r.effectiveDate > query.data.today && <span className="ml-2 rounded-full bg-tint px-2 py-1 text-xs">{t('scheduled')}</span>}</>,
    purity: r.purity,
    ratePerBhori: n(r.ratePerBhori),
    perAna: n(unitRate(r.ratePerBhori, 16)),
    perRoti: n(unitRate(r.ratePerBhori, 96)),
    perPoint: n(unitRate(r.ratePerBhori, 960)),
    enteredBy: r.createdBy?.name ?? '-',
    enteredAt: new Date(r.createdAt).toLocaleString(locale, { timeZone: 'Asia/Dhaka' }),
  }));

  return (
    <PageContainer>
      <PageHeader title={t('goldRate')} actions={['owner', 'admin'].includes(user.role) && (
        <Button onClick={() => { mutation.reset(); setSaved(false); setAdding(true); }} className="flex items-center gap-1"><Plus size={16} />{t('rateAdd')}</Button>
      )} />
      {saved && <p role="status" className="rounded-lg bg-tint p-3 text-sm">{t('rateSaved')}</p>}
      <MetalTabs value={filters.metal} onChange={(metal) => setFilters({ metal, purity: '', page: 1 })} />
      <CurrentRates metal={filters.metal} />
      <Card title={t('rateHistory')}>
        <select value={filters.purity} aria-label={t('purity')} onChange={(e) => setFilters((f) => ({ ...f, purity: e.target.value, page: 1 }))}
          className="mb-4 rounded-lg border border-line-strong bg-card px-3 py-2 text-sm">
          <option value="">{t('all')}</option>
          {PURITIES_OF[filters.metal].map((p) => <option key={p}>{p}</option>)}
        </select>
        {query.isPending && <Loading />}
        {query.isError && <EmptyState title={t('rateLoadError')} action={<Button variant="secondary" onClick={() => query.refetch()}>{t('retest')}</Button>} />}
        {query.isSuccess && (rows.length ? <Table columns={columns} rows={rows} /> : <EmptyState title={t('rateEmpty')} />)}
        {pages > 1 && (
          <div className="mt-4 flex items-center justify-end gap-3 text-sm">
            <Button variant="secondary" disabled={filters.page <= 1} onClick={() => setFilters((f) => ({ ...f, page: f.page - 1 }))}>{t('prev')}</Button>
            <span>{n(filters.page)} / {n(pages)}</span>
            <Button variant="secondary" disabled={filters.page >= pages} onClick={() => setFilters((f) => ({ ...f, page: f.page + 1 }))}>{t('next')}</Button>
          </div>
        )}
      </Card>
      {adding && (
        <Modal title={t('rateAdd')} onClose={() => setAdding(false)}>
          <GoldRateForm metal={filters.metal} pending={mutation.isPending} failure={mutation.error && (mutation.error.response?.data?.message && language === 'en' ? mutation.error.response.data.message : t('rateFailed'))}
            onSave={(values) => { if (!mutation.isPending) mutation.mutate(values); }} onCancel={() => setAdding(false)} />
        </Modal>
      )}
    </PageContainer>
  );
}