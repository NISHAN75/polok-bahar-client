import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';
import { Link, useLocation, useParams } from 'react-router-dom';
import { usePurityLabel } from '../../components/common/Metal.jsx';
import PageContainer from '../../components/common/PageContainer.jsx';
import Button from '../../components/ui/Button.jsx';
import Card from '../../components/ui/Card.jsx';
import { useAuth } from '../../hooks/useAuth.js';
import { useLanguage } from '../../hooks/useLanguage.js';
import { useShopName } from '../../hooks/useSettings.js';
import { cancelPurchase, confirmPurchase, getPurchase } from '../../services/purchase.service.js';
import { bhoriFromGram } from '../../utils/goldRate.js';
import { money } from '../../utils/money.js';
import { control, State, Weight } from '../inventory/shared.jsx';
import { ErrorText, STATUS } from './common.jsx';

export default function PurchaseDetails() {
  const purityLabel = usePurityLabel();
  const { id } = useParams();
  const { t, language } = useLanguage();
  const { user } = useAuth();
  const client = useQueryClient();
  const saved = useLocation().state?.saved;
  const shopName = useShopName();
  const [reason, setReason] = useState('');
  const query = useQuery({ queryKey: ['purchase', id], queryFn: () => getPurchase(id), retry: false });
  const done = () => ['purchase', 'purchases', 'inventory', 'products', 'pos'].forEach((key) => client.invalidateQueries({ queryKey: [key] }));
  const confirm = useMutation({ mutationFn: confirmPurchase, onSettled: done });
  const cancel = useMutation({ mutationFn: cancelPurchase, onSettled: done });
  const p = query.data;
  const busy = confirm.isPending || cancel.isPending;
  const canManage = user.permissions.includes('purchases:manage') && ['owner', 'admin', 'manager'].includes(user.role);
  return (
    <PageContainer>
      {saved && <p role="status" className="rounded-lg bg-tint p-2 text-sm print:hidden">{t('purSaved')}</p>}
      <State query={query}>
        {p && (
          <>
            <Card className="print:border-0 print:p-0">
              <header className="mb-4 border-b-2 border-accent pb-3 text-center">
                <h1 className="text-2xl font-bold">{shopName}</h1>
                <p>{t('purInvoice')} · {p.invoiceNo ?? t('purDraft')} · {t(STATUS[p.status])}</p>
              </header>
              <p className="text-sm">{t('purDate')}: {p.date}{p.reference && ` · ${t('purReference')}: ${p.reference}`}</p>
              <p className="text-sm">{t('purSupplier')}: {[p.supplierInfo.name, p.supplierInfo.company, p.supplierInfo.mobile, p.supplierInfo.address].filter(Boolean).join(', ')}</p>
              <ol className="my-4 divide-y divide-line text-sm">
                {p.items.map((line, i) => (
                  <li key={i} className="grid break-inside-avoid gap-2 py-3 sm:grid-cols-3 print:grid-cols-3">
                    <div><p className="font-semibold">{i + 1}. {line.productName[language]}</p><p>{line.sku} · {line.category?.[language]} · {purityLabel(line.metal, line.purity)}</p><p className="text-muted">{line.description}</p></div>
                    <div>
                      <span className="text-muted">{t('purGold')}</span><Weight value={line.weight} />
                      {line.grossPoints !== line.points && <><span className="text-muted">{t('purGross')}</span><Weight value={line.gross} /></>}
                      {line.stonePoints > 0 && <><span className="text-muted">{t('purStone')}</span><Weight value={line.stone} /></>}
                    </div>
                    <div className="sm:text-right print:text-right"><p>{t('purRate')}: {money(line.ratePerBhori ?? bhoriFromGram(line.ratePerGram), language)}</p><p>{t('purMaking')}: {money(line.makingCharge, language)}</p><p className="font-semibold">{t('purTotal')}: {money(line.total, language)}</p></div>
                  </li>
                ))}
              </ol>
              <p className="border-t-2 border-accent pt-3 text-right text-lg font-bold">{t('purGrand')}: {money(p.grandTotal, language)}</p>
              {p.notes && <p className="text-sm">{t('supNotes')}: {p.notes}</p>}
              {p.status === 'cancelled' && <p className="font-semibold text-danger">{t('purReason')}: {p.cancelReason}</p>}
            </Card>
            <div className="flex flex-wrap items-center justify-end gap-2 print:hidden">
              <ErrorText error={confirm.error ?? cancel.error} />
              <Button variant="secondary" onClick={() => window.print()}>{t('purPrint')}</Button>
              {canManage && p.status === 'draft' && <><Link className="underline" to={`/purchases/${id}/edit`}>{t('purEditDraft')}</Link><Button disabled={busy} onClick={() => window.confirm(t('purConfirmAsk')) && confirm.mutate(id)}>{t('purConfirm')}</Button></>}
              {canManage && p.status !== 'cancelled' && <>
                <input className={control} maxLength={300} value={reason} onChange={(e) => setReason(e.target.value)} placeholder={t('purReason')} aria-label={t('purReason')} />
                <Button variant="secondary" disabled={busy || reason.trim().length < 3} onClick={() => cancel.mutate({ id, reason })}>{t('purCancel')}</Button>
              </>}
            </div>
          </>
        )}
      </State>
    </PageContainer>
  );
}
