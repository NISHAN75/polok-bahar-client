import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { METALS, PURITIES_OF } from '../../components/common/Metal.jsx';
import PageContainer from '../../components/common/PageContainer.jsx';
import PageHeader from '../../components/common/PageHeader.jsx';
import Button from '../../components/ui/Button.jsx';
import Card from '../../components/ui/Card.jsx';
import { useLanguage } from '../../hooks/useLanguage.js';
import { currentGoldRates } from '../../services/goldRate.service.js';
import { listProducts } from '../../services/product.service.js';
import { getPurchase, listSuppliers, savePurchase } from '../../services/purchase.service.js';
import { bhoriFromGram } from '../../utils/goldRate.js';
import { toPoints } from '../../utils/weight.js';
import { control, State } from '../inventory/shared.jsx';
import { ErrorText } from './common.jsx';

const UNITS = ['vori', 'ana', 'roti', 'point'];
const blank = () => ({ key: crypto.randomUUID(), productId: '', label: '', description: '', metal: 'gold', purity: '22K', gold: {}, gross: {}, stone: {}, ratePerBhori: '', makingCharge: '' });
const numbers = (weight) => Object.fromEntries(UNITS.map((u) => [u, Number(weight[u]) || 0]));
const field = `${control} w-full`;

function WeightInput({ label, value, onChange }) {
  const { t } = useLanguage();
  return (
    <fieldset>
      <legend className="text-sm font-medium">{label}</legend>
      <div className="grid grid-cols-4 gap-1">
        {UNITS.map((u) => <label key={u} className="text-xs text-muted">{t(`u_${u}`)}<input className={field} type="number" min="0" step="1" value={value[u] || ''} onChange={(e) => onChange({ ...value, [u]: e.target.value })} /></label>)}
      </div>
    </fieldset>
  );
}

function Line({ line, rates, change, remove }) {
  const { t, language } = useLanguage();
  const [search, setSearch] = useState('');
  const products = useQuery({ queryKey: ['products', 'pick', line.metal, search], queryFn: () => listProducts({ search, metal: line.metal, status: 'active', limit: 50 }) });
  const rateFor = (metal, purity) => rates[metal].find((r) => r.purity === purity)?.rate?.ratePerBhori ?? '';
  const name = (p) => `${language === 'bn' ? p.nameBn : p.nameEn} (${p.sku})`;
  const list = products.data?.data ?? [];
  const pick = (id) => {
    const p = list.find((x) => x._id === id);
    change(p ? { productId: id, label: name(p), metal: p.metal ?? 'gold', purity: p.purity, ratePerBhori: rateFor(p.metal ?? 'gold', p.purity) } : { productId: '' });
  };
  return (
    <div className="space-y-3">
      <label className="block text-sm font-medium">{t('metal')}
        <select className={field} value={line.metal} onChange={(e) => { setSearch(''); change({ metal: e.target.value, productId: '', label: '', purity: '22K', ratePerBhori: '' }); }}>
          {METALS.map((m) => <option key={m} value={m}>{t(`metal_${m}`)}</option>)}
        </select>
      </label>
      <div className="grid gap-2 sm:grid-cols-2">
        <input className={field} value={search} maxLength={80} onChange={(e) => setSearch(e.target.value)} placeholder={t('purFind')} aria-label={t('purFind')} />
        <select className={field} value={line.productId} onChange={(e) => pick(e.target.value)} aria-label={t('purProduct')}>
          <option value="">{t('purProduct')}</option>
          {line.productId && !list.some((p) => p._id === line.productId) && <option value={line.productId}>{line.label}</option>}
          {list.map((p) => <option key={p._id} value={p._id}>{name(p)}</option>)}
        </select>
        <input className={field} value={line.description} maxLength={200} onChange={(e) => change({ description: e.target.value })} placeholder={t('purDescription')} aria-label={t('purDescription')} />
        <select className={field} value={line.purity} onChange={(e) => change({ purity: e.target.value, ratePerBhori: rateFor(line.metal, e.target.value) })} aria-label={t('purPurity')}>
          {PURITIES_OF[line.metal].map((p) => <option key={p}>{p}</option>)}
        </select>
      </div>
      {products.isSuccess && !list.length && <p role="alert" className="text-sm text-danger">{t('purNoProduct')}</p>}
      <WeightInput label={t('purGold')} value={line.gold} onChange={(gold) => change({ gold })} />
      <WeightInput label={t('purGross')} value={line.gross} onChange={(gross) => change({ gross })} />
      <WeightInput label={t('purStone')} value={line.stone} onChange={(stone) => change({ stone })} />
      <div className="grid gap-2 sm:grid-cols-2">
        {[['ratePerBhori', 'purRate'], ['makingCharge', 'purMaking']].map(([key, label]) => <label key={key} className="text-sm">{t(label)}<input className={field} type="number" min="0" step="0.01" value={line[key]} onChange={(e) => change({ [key]: e.target.value })} /></label>)}
      </div>
      {remove && <button type="button" className="text-sm text-danger underline" onClick={remove}>{t('posRemove')}</button>}
    </div>
  );
}

function Editor({ draft, rates }) {
  const { t, language } = useLanguage();
  const navigate = useNavigate();
  const client = useQueryClient();
  const [head, setHead] = useState({ supplierId: draft?.supplier ?? '', date: draft?.date ?? new Date().toLocaleDateString('en-CA', { timeZone: 'Asia/Dhaka' }), reference: draft?.reference ?? '', notes: draft?.notes ?? '' });
  const [lines, setLines] = useState(() => draft?.items.map((l) => ({ key: crypto.randomUUID(), productId: l.product, label: `${l.productName[language]} (${l.sku})`, description: l.description, metal: l.metal ?? 'gold', purity: l.purity, gold: l.weight, gross: l.gross, stone: l.stone, ratePerBhori: l.ratePerBhori ?? bhoriFromGram(l.ratePerBhori), makingCharge: l.makingCharge })) ?? [blank()]);
  const [invalid, setInvalid] = useState(false);
  const suppliers = useQuery({ queryKey: ['suppliers', 'active'], queryFn: () => listSuppliers({ status: 'active', limit: 100 }) });
  const save = useMutation({ mutationFn: savePurchase, onSuccess: (p) => { client.invalidateQueries({ queryKey: ['purchases'] }); client.removeQueries({ queryKey: ['purchase', p._id] }); navigate(`/purchases/${p._id}`, { state: { saved: true } }); } });
  const set = (key) => (e) => setHead((h) => ({ ...h, [key]: e.target.value }));
  const submit = (e) => {
    e.preventDefault();
    const bad = !head.supplierId || !head.date || lines.some((l) => !l.productId || !toPoints(l.gold) || !(Number(l.ratePerBhori) > 0));
    setInvalid(bad);
    if (bad) return;
    save.mutate({ id: draft?._id, ...head, items: lines.map((l) => ({ productId: l.productId, description: l.description, purity: l.purity, gold: numbers(l.gold), stone: numbers(l.stone), ...(toPoints(l.gross) && { gross: numbers(l.gross) }), ratePerBhori: Number(l.ratePerBhori), makingCharge: Number(l.makingCharge) || 0 })) });
  };
  return (
    <form className="space-y-4" onSubmit={submit}>
      <Card>
        <div className="grid gap-2 sm:grid-cols-2">
          <select className={field} value={head.supplierId} onChange={set('supplierId')} aria-label={t('purSupplier')}>
            <option value="">{t('purSupplier')}</option>
            {suppliers.data?.data.map((s) => <option key={s._id} value={s._id}>{s.name} ({s.mobile})</option>)}
          </select>
          <input type="date" className={field} value={head.date} onChange={set('date')} aria-label={t('purDate')} />
          <input className={field} maxLength={80} value={head.reference} onChange={set('reference')} placeholder={t('purReference')} aria-label={t('purReference')} />
          <input className={field} maxLength={500} value={head.notes} onChange={set('notes')} placeholder={t('supNotes')} aria-label={t('supNotes')} />
        </div>
      </Card>
      {lines.map((line, i) => (
        <Card key={line.key} title={`${t('purItem')} ${i + 1}`}>
          <Line line={line} rates={rates} change={(patch) => setLines((all) => all.map((l) => (l.key === line.key ? { ...l, ...patch } : l)))} remove={lines.length > 1 && (() => setLines((all) => all.filter((l) => l.key !== line.key)))} />
        </Card>
      ))}
      {invalid && <p role="alert" className="text-sm text-danger">{t('purRequired')}</p>}
      <ErrorText error={save.error} />
      <div className="flex flex-wrap justify-end gap-2">
        <Button variant="secondary" disabled={lines.length >= 50} onClick={() => setLines((all) => [...all, blank()])}>{t('purAddItem')}</Button>
        <Button type="submit" disabled={save.isPending}>{t('purSave')}</Button>
      </div>
    </form>
  );
}

export default function PurchaseForm() {
  const { id } = useParams();
  const { t } = useLanguage();
  const rates = useQuery({ queryKey: ['goldRates', 'current', 'both'], queryFn: async () => { const [gold, silver] = await Promise.all([currentGoldRates('gold'), currentGoldRates('silver')]); return { gold, silver }; } });
  const draft = useQuery({ queryKey: ['purchase', id], queryFn: () => getPurchase(id), enabled: !!id, refetchOnWindowFocus: false });
  return (
    <PageContainer>
      <PageHeader title={t(id ? 'purEditDraft' : 'purNew')} />
      <State query={id && !draft.data ? draft : rates}>{rates.data && <Editor key={id ?? 'new'} draft={draft.data} rates={rates.data} />}</State>
    </PageContainer>
  );
}