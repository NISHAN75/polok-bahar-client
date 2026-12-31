import { zodResolver } from '@hookform/resolvers/zod';
import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useEffect, useRef, useState } from 'react';
import { useForm } from 'react-hook-form';
import { Link } from 'react-router-dom';
import { z } from 'zod';
import { METALS, PURITIES_OF, usePurityLabel } from '../../components/common/Metal.jsx';
import PageContainer from '../../components/common/PageContainer.jsx';
import PageHeader from '../../components/common/PageHeader.jsx';
import Button from '../../components/ui/Button.jsx';
import Card from '../../components/ui/Card.jsx';
import Input from '../../components/ui/Input.jsx';
import Modal from '../../components/ui/Modal.jsx';
import { useAuth } from '../../hooks/useAuth.js';
import { useLanguage } from '../../hooks/useLanguage.js';
import { listCategories } from '../../services/category.service.js';
import { createSale, getItem, posItems } from '../../services/sales.service.js';
import { money, total } from '../../utils/money.js';
import { control, Pager, State, Weight } from '../inventory/shared.jsx';
import Cart, { Line } from './Cart.jsx';
import CustomerPicker from './CustomerPicker.jsx';

const schema = z.object({ walkIn: z.boolean(), name: z.string().trim().max(120), phone: z.string().trim().max(30), address: z.string().trim().max(300) })
  .superRefine((v, ctx) => {
    if (v.walkIn) return;
    if (!v.name && !v.phone) ctx.addIssue({ code: 'custom', path: ['name'], message: 'posNeedContact' });
    if (v.phone && !/^\+?[0-9০-৯][0-9০-৯ ()-]{5,29}$/.test(v.phone)) ctx.addIssue({ code: 'custom', path: ['phone'], message: 'posBadPhone' });
  });
const empty = { walkIn: true, name: '', phone: '', address: '' };

export default function Pos() {
  const purityLabel = usePurityLabel();
  const { t, language } = useLanguage();
  const { can } = useAuth();
  const queryClient = useQueryClient();
  const [text, setText] = useState('');
  const [filters, setFilters] = useState({ search: '', category: '', metal: '', purity: '', page: 1 });
  const [cart, setCart] = useState([]);
  const [review, setReview] = useState(null); // customer details while the confirm dialog is open
  const [done, setDone] = useState(null);
  const [notice, setNotice] = useState('');
  const [checking, setChecking] = useState(false);
  const [picked, setPicked] = useState(null); // a saved customer
  const lock = useRef(false);
  const { register, handleSubmit, watch, reset, setValue, formState: { errors } } = useForm({ resolver: zodResolver(schema), defaultValues: empty });

  useEffect(() => {
    const timer = setTimeout(() => setFilters((f) => (f.search === text ? f : { ...f, search: text, page: 1 })), 300);
    return () => clearTimeout(timer);
  }, [text]);
  const filter = (key) => (event) => setFilters((f) => ({ ...f, [key]: event.target.value, page: 1 }));

  const stock = useQuery({ queryKey: ['pos', filters], queryFn: () => posItems({ ...filters, limit: 12 }), placeholderData: keepPreviousData, retry: false });
  const categories = useQuery({ queryKey: ['categories', 'pos'], queryFn: () => listCategories({ status: 'active', limit: 50 }), enabled: can('categories') });
  const refresh = () => ['pos', 'inventory', 'products'].forEach((key) => queryClient.invalidateQueries({ queryKey: [key] }));

  // The fields are filled only so the form check and the review dialog work; the server receives the id.
  const pick = (customer) => {
    setPicked(customer);
    setValue('name', customer?.name ?? '');
    setValue('phone', customer?.mobileKey ?? '');
    setValue('address', customer?.address ?? '');
  };

  const add = (item) => {
    if (cart.length >= 50) return setNotice('posMax');
    setNotice('');
    setCart((list) => (list.some((x) => x._id === item._id) ? list : [...list, item]));
  };

  // Reads the cart items again, so sold pieces and new prices show before anything is created.
  const recheck = async () => {
    const results = await Promise.all(cart.map((item) => getItem(item._id).catch((error) => {
      const status = error.response?.status;
      if (status === 404) return null;
      if (status === 403) return item; // no product access: the server still validates the sale
      throw error;
    })));
    const fresh = results.filter((item) => item?.status === 'in_stock' && item.sellingPrice != null);
    const message = fresh.length < cart.length ? 'posChanged' : total(fresh) !== total(cart) ? 'posPriceChanged' : '';
    setCart(fresh);
    setNotice(message);
    return { fresh, message };
  };

  const openReview = async (values) => {
    if (checking || !cart.length) return;
    setChecking(true);
    try {
      const { fresh } = await recheck();
      if (fresh.length) setReview(values);
    } catch { setNotice('posFailed'); } finally { setChecking(false); }
  };

  const sale = useMutation({
    mutationFn: createSale,
    onSuccess: (invoice) => { setDone(invoice); setReview(null); setCart([]); setNotice(''); setPicked(null); reset(empty); refresh(); queryClient.invalidateQueries({ queryKey: ['customer-sales'] }); },
    onError: async (error) => {
      setNotice('');
      setReview(null);
      refresh();
      if (!error.response) return setNotice('posUnknown');
      if (error.response.status === 409) await recheck().catch(() => {});
      setNotice((current) => current || 'posFailed');
    },
    onSettled: () => { lock.current = false; },
  });

  const confirm = () => {
    if (lock.current) return;
    lock.current = true;
    const { walkIn, name, phone, address } = review;
    sale.mutate({ itemIds: cart.map((item) => item._id), isWalkIn: walkIn, ...(!walkIn && (picked ? { customerId: picked._id } : { customer: { name, phone, address } })) });
  };

  const rows = stock.data?.data ?? [];
  return (
    <PageContainer>
      <PageHeader title={t('posTitle')} />
      <div className="grid items-start gap-5 pb-16 lg:grid-cols-[minmax(0,1fr)_23rem] lg:pb-0">
        <div className="min-w-0 space-y-4">
          <div className="grid gap-2 sm:grid-cols-[minmax(0,1fr)_auto_auto]">
            <input className={control} value={text} maxLength={80} onChange={(e) => setText(e.target.value)} placeholder={t('invSearch')} aria-label={t('invSearch')} />
            <select className={control} value={filters.category} onChange={filter('category')} aria-label={t('posAllCategories')}>
              <option value="">{t('posAllCategories')}</option>
              {categories.data?.data.map((c) => <option key={c._id} value={c._id}>{language === 'bn' ? c.nameBn : c.nameEn}</option>)}
            </select>
            <select className={control} value={filters.metal} onChange={(e) => setFilters((f) => ({ ...f, metal: e.target.value, purity: '', page: 1 }))} aria-label={t('metal')}>
              <option value="">{t('metalAll')}</option>
              {METALS.map((m) => <option key={m} value={m}>{t(`metal_${m}`)}</option>)}
            </select>
            <select className={control} value={filters.purity} onChange={filter('purity')} aria-label={t('posAllPurities')}>
              <option value="">{t('posAllPurities')}</option>
              {PURITIES_OF[filters.metal || 'gold'].map((p) => <option key={p}>{p}</option>)}
            </select>
          </div>
          <State query={stock} empty={!rows.length}>
            <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
              {rows.map((item) => {
                const added = cart.some((x) => x._id === item._id);
                return (
                  <article key={item._id} className="flex flex-col overflow-hidden rounded-xl border border-line bg-card">
                    {item.image ? <img src={item.image} alt="" loading="lazy" className="aspect-[4/3] w-full object-cover" /> : <div className="grid aspect-[4/3] place-items-center bg-tint text-3xl" aria-hidden="true">◇</div>}
                    <div className="flex flex-1 flex-col gap-1 p-3 text-sm">
                      <h3 className="font-semibold">{item.productName[language]}</h3>
                      <p className="text-muted">{item.sku} #{item.serial} · {purityLabel(item.metal, item.purity)}</p>
                      <Weight value={item.net} />
                      <p className="text-muted">{t('posRate')}: {item.rate ? money(item.rate.ratePerBhori, language) : t('posNoRate')}</p>
                      <p className="mt-auto text-lg font-bold text-primary-dark">{money(item.sellingPrice, language)}</p>
                      <Button disabled={added || item.sellingPrice == null} onClick={() => add(item)}>{t(added ? 'posAdded' : 'posAdd')}</Button>
                    </div>
                  </article>
                );
              })}
            </div>
          </State>
          <Pager page={filters.page} pages={stock.data?.pagination.pages} onPage={(page) => setFilters((f) => ({ ...f, page }))} />
        </div>

        <div id="cart" className="min-w-0 scroll-mt-20 lg:sticky lg:top-20">
          <Card title={t('posCart')}>
            {notice && <p role="alert" className="mb-3 rounded-lg border border-danger-line bg-danger-tint p-2 text-sm text-danger">{t(notice)}</p>}
            {done && !cart.length && (
              <div role="status" className="mb-3 rounded-lg border border-accent bg-tint p-3 text-sm">
                <p className="font-bold">{t('posDone')}</p>
                <p>{t('posInvoiceNo')}: {done.invoiceNo}</p>
                <p>{t('posGrand')}: {money(done.grandTotal, language)}</p>
                {can('sales') && <Link className="text-primary-dark underline" to={`/sales/${done._id}`}>{t('posView')}</Link>}
              </div>
            )}
            <Cart items={cart} onRemove={(id) => setCart((list) => list.filter((x) => x._id !== id))} />
            <form className="mt-4 space-y-3" onSubmit={handleSubmit(openReview)} noValidate>
              <label className="flex items-center gap-2 text-sm font-medium"><input type="checkbox" {...register('walkIn')} />{t('posWalkIn')}</label>
              {!watch('walkIn') && picked && (
                <div className="flex justify-between gap-2 rounded-lg border border-accent bg-tint p-2 text-sm">
                  <span>{picked.name} · {picked.mobile}</span>
                  <button type="button" className="underline" onClick={() => pick(null)}>{t('posChange')}</button>
                </div>
              )}
              {!watch('walkIn') && !picked && can('customers') && <CustomerPicker onPick={pick} />}
              {!watch('walkIn') && !picked && ['name', 'phone', 'address'].map((field) => (
                <Input key={field} label={t(`pos${field[0].toUpperCase()}${field.slice(1)}`)} error={errors[field] && t(errors[field].message)} {...register(field)} />
              ))}
              <Button type="submit" className="w-full" disabled={!cart.length || checking || sale.isPending}>{t('posReview')}</Button>
            </form>
          </Card>
        </div>
      </div>

      {cart.length > 0 && (
        <a href="#cart" className="fixed inset-x-3 bottom-3 z-10 flex justify-between rounded-lg bg-primary p-3 font-semibold text-on-primary shadow-lg lg:hidden">
          <span>{t('posCart')} ({cart.length})</span><span>{money(total(cart), language)}</span>
        </a>
      )}

      {review && (
        <Modal title={t('posReview')} onClose={() => !sale.isPending && setReview(null)}>
          {notice && <p role="alert" className="text-sm text-danger">{t(notice)}</p>}
          <div className="mb-2 text-sm">
            <Line label={t('posCustomer')} value={review.walkIn ? t('posWalkIn') : [review.name, review.phone].filter(Boolean).join(', ')} />
            {!review.walkIn && review.address && <p className="text-muted">{review.address}</p>}
          </div>
          <Cart items={cart} />
          <div className="mt-4 flex justify-end gap-2">
            <Button variant="secondary" disabled={sale.isPending} onClick={() => setReview(null)}>{t('posBack')}</Button>
            <Button disabled={sale.isPending} onClick={confirm}>{t(sale.isPending ? 'posCreating' : 'posConfirm')}</Button>
          </div>
        </Modal>
      )}
    </PageContainer>
  );
}