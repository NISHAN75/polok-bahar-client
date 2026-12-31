import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';
import { useAuth } from '../../hooks/useAuth.js';
import { useLanguage } from '../../hooks/useLanguage.js';
import GoldRateForm from '../../pages/goldRate/GoldRateForm.jsx';
import { createGoldRate, currentGoldRates } from '../../services/goldRate.service.js';
import { formatNumber } from '../../utils/format.js';
import Modal from '../ui/Modal.jsx';
import BhoriBreakdown from './BhoriBreakdown.jsx';

export default function CurrentRates({ metal = 'gold' }) {
  const { t, language } = useLanguage();
  const { user } = useAuth();
  const canUpdate = ['owner', 'admin'].includes(user.role);
  const queryClient = useQueryClient();
  const [editing, setEditing] = useState('');
  const { data, isPending, isError, refetch } = useQuery({ queryKey: ['goldRates', 'current', metal], queryFn: () => currentGoldRates(metal), retry: false });
  // An update saves a new record, so the old rate stays in history.
  const mutation = useMutation({
    mutationFn: createGoldRate,
    onSuccess: () => { setEditing(''); return queryClient.invalidateQueries({ queryKey: ['goldRates'] }); },
  });
  const n = (value) => formatNumber(value, language);
  return (
    <section className="rounded-xl bg-sidebar p-5 text-on-dark">
      <h2 className="font-semibold text-accent">{t(`metal_${metal}`)} · {t('currentRates')} <span className="text-sm font-normal text-on-dark-muted">({t('perBhori')})</span></h2>
      {isPending && <p role="status" className="mt-3">{t('loading')}</p>}
      {isError && <p role="alert" className="mt-3">{t('rateLoadError')} <button type="button" onClick={() => refetch()} className="underline">{t('retest')}</button></p>}
      {data && (
        <dl className="mt-3 grid grid-cols-2 gap-4 md:grid-cols-4">
          {data.map(({ purity, rate }) => (
            <div key={purity} className="border-l-2 border-accent pl-3">
              <dt className="text-sm text-on-dark-muted">{purity}</dt>
              <dd className="text-xl font-bold sm:text-2xl">{rate ? n(rate.ratePerBhori) : t('notSet')}</dd>
              {rate && (
                <dd className="text-xs text-on-dark-muted">
                  <BhoriBreakdown rate={rate.ratePerBhori} className="my-1 max-w-48" />
                  <p>{t('effectiveDate')}: {new Date(rate.effectiveDate).toLocaleDateString(language === 'bn' ? 'bn-BD' : 'en-GB', { timeZone: 'Asia/Dhaka' })}</p>
                  <p>{t('enteredAt')}: {new Date(rate.createdAt).toLocaleString(language === 'bn' ? 'bn-BD' : 'en-GB', { timeZone: 'Asia/Dhaka' })}{rate.createdBy?.name && ` · ${rate.createdBy.name}`}</p>
                </dd>
              )}
              {canUpdate && (
                <dd className="mt-2">
                  <button type="button" onClick={() => { mutation.reset(); setEditing(purity); }} aria-label={`${t('rateUpdate')} ${purity}`}
                    className="rounded-lg border border-accent px-3 py-1 text-sm font-semibold text-accent hover:bg-white/10">{t('rateUpdate')}</button>
                </dd>
              )}
            </div>
          ))}
        </dl>
      )}
      {editing && (
        <Modal title={`${t('rateUpdate')}: ${editing}`} onClose={() => setEditing('')}>
          <GoldRateForm metal={metal} purity={editing} pending={mutation.isPending} failure={mutation.isError && t('rateFailed')}
            onSave={(values) => { if (!mutation.isPending) mutation.mutate(values); }} onCancel={() => setEditing('')} />
        </Modal>
      )}
    </section>
  );
}