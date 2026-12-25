import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { ImageOff, Plus } from 'lucide-react';
import { useEffect, useState } from 'react';
import EmptyState from '../../components/common/EmptyState.jsx';
import Loading from '../../components/common/Loading.jsx';
import PageContainer from '../../components/common/PageContainer.jsx';
import PageHeader from '../../components/common/PageHeader.jsx';
import Button from '../../components/ui/Button.jsx';
import Card from '../../components/ui/Card.jsx';
import Modal from '../../components/ui/Modal.jsx';
import Table from '../../components/ui/Table.jsx';
import { useAuth } from '../../hooks/useAuth.js';
import { useLanguage } from '../../hooks/useLanguage.js';
import { deleteCategory, listCategories, saveCategory, setCategoryStatus } from '../../services/category.service.js';
import CategoryForm from './CategoryForm.jsx';

const actions = { save: saveCategory, status: setCategoryStatus, remove: deleteCategory };

export default function Categories() {
  const { t, language } = useLanguage();
  const { user } = useAuth();
  const allowed = (action) => user.permissions.includes(`categories:${action}`);
  const queryClient = useQueryClient();
  const [text, setText] = useState('');
  const [filters, setFilters] = useState({ search: '', status: 'all', page: 1 });
  const [dialog, setDialog] = useState(null);
  const [notice, setNotice] = useState('');

  useEffect(() => {
    const timer = setTimeout(() => setFilters((f) => (f.search === text ? f : { ...f, search: text, page: 1 })), 350);
    return () => clearTimeout(timer);
  }, [text]);

  const query = useQuery({ queryKey: ['categories', filters], queryFn: () => listCategories(filters), placeholderData: keepPreviousData, retry: false });
  const pages = query.data?.pagination.pages;
  // Deleting the last row of the last page moves back one page.
  useEffect(() => { if (pages && filters.page > pages) setFilters((f) => ({ ...f, page: pages })); }, [pages, filters.page]);

  const mutation = useMutation({
    mutationFn: ({ type, values }) => actions[type](values),
    onError: (failure) => {
      if (!failure.imageFailed) return;
      setDialog(null);
      setNotice('imageError');
      queryClient.invalidateQueries({ queryKey: ['categories'] });
    },
    onSuccess: (data, { type }) => {
      setDialog(null);
      setNotice(type === 'remove' ? 'removed' : 'saved');
      return queryClient.invalidateQueries({ queryKey: ['categories'] });
    },
  });
  const code = mutation.error?.response?.status;
  const error = mutation.error && !mutation.error.imageFailed && (code === 409 ? (mutation.variables.type === 'remove' ? 'inUse' : 'duplicate') : 'failed');
  const open = (next) => { mutation.reset(); setNotice(''); setDialog(next); };
  const run = (type, values) => { if (!mutation.isPending) mutation.mutate({ type, values }); };
  const link = (label, onClick) => <button type="button" onClick={onClick} disabled={mutation.isPending} className="text-sm font-medium text-primary-dark underline">{t(label)}</button>;

  const columns = ['serial', 'image', 'nameBn', 'nameEn', 'status', 'created', 'actions'].map((key) => ({ key, label: t(key) }));
  const { page = 1, limit = 10 } = query.data?.pagination ?? {};
  const rows = (query.data?.data ?? []).map((c, index) => ({
    id: c._id,
    serial: ((page - 1) * limit + index + 1).toLocaleString(language === 'bn' ? 'bn-BD' : 'en-GB'),
    image: c.image ? <img src={c.image} alt="" referrerPolicy="no-referrer" className="h-10 w-10 rounded object-cover" /> : <ImageOff className="text-muted" aria-hidden="true" />,
    nameBn: c.nameBn,
    nameEn: c.nameEn,
    status: <span className={`rounded-full px-2 py-1 text-xs ${c.isActive ? 'bg-tint' : 'border border-line text-muted'}`}>{t(c.isActive ? 'active' : 'inactive')}</span>,
    created: new Date(c.createdAt).toLocaleDateString(language === 'bn' ? 'bn-BD' : 'en-GB', { timeZone: 'Asia/Dhaka' }),
    actions: (
      <div className="flex gap-3">
        {allowed('update') && link('edit', () => open({ type: 'form', category: c }))}
        {allowed('update') && link(c.isActive ? 'deactivate' : 'activate', () => (c.isActive ? open({ type: 'status', category: c }) : run('status', { id: c._id, isActive: true })))}
        {allowed('delete') && link('remove', () => open({ type: 'remove', category: c }))}
      </div>
    ),
  }));
  

  const control = 'rounded-lg border border-line-strong bg-card px-3 py-2 text-sm';
  return (
    <PageContainer>
      <PageHeader title={t('catTitle')} actions={allowed('create') && (
        <Button onClick={() => open({ type: 'form' })} className="flex items-center gap-1"><Plus size={16} />{t('catAdd')}</Button>
      )} />
      {notice && <p role="status" className="rounded-lg bg-tint p-3 text-sm">{t(notice)}</p>}
      {!dialog && error && <p role="alert" className="text-sm text-danger">{t(error)}</p>}
      <Card>
        <div className="mb-4 flex flex-wrap gap-2">
          <input type="search" value={text} onChange={(e) => setText(e.target.value)} placeholder={t('search')} aria-label={t('search')} className={`${control} min-w-0 flex-1`} />
          <select value={filters.status} aria-label={t('status')} onChange={(e) => setFilters((f) => ({ ...f, status: e.target.value, page: 1 }))} className={control}>
            {['all', 'active', 'inactive'].map((value) => <option key={value} value={value}>{t(value)}</option>)}
          </select>
        </div>
        {query.isPending && <Loading />}
        {query.isError && <EmptyState title={t('loadError')} action={<Button variant="secondary" onClick={() => query.refetch()}>{t('retest')}</Button>} />}
        {query.isSuccess && (rows.length ? <Table columns={columns} rows={rows} /> : <EmptyState title={t('catEmpty')} />)}
        {pages > 1 && (
          <div className="mt-4 flex items-center justify-end gap-3 text-sm">
            <Button variant="secondary" disabled={filters.page <= 1} onClick={() => setFilters((f) => ({ ...f, page: f.page - 1 }))}>{t('prev')}</Button>
            <span>{filters.page} / {pages}</span>
            <Button variant="secondary" disabled={filters.page >= pages} onClick={() => setFilters((f) => ({ ...f, page: f.page + 1 }))}>{t('next')}</Button>
          </div>
        )}
      </Card>
      {dialog?.type === 'form' && (
        <Modal title={t(dialog.category ? 'catEdit' : 'catAdd')} onClose={() => setDialog(null)}>
          <CategoryForm category={dialog.category} pending={mutation.isPending} error={error} onSave={(values) => run('save', values)} onCancel={() => setDialog(null)} />
        </Modal>
      )}
      {(dialog?.type === 'remove' || dialog?.type === 'status') && (
        <Modal title={t(dialog.type === 'remove' ? 'confirmRemove' : 'confirmDeactivate')} onClose={() => setDialog(null)}>
          <p className="mb-4">{language === 'bn' ? dialog.category.nameBn : dialog.category.nameEn}</p>
          {error && <p role="alert" className="mb-3 text-sm text-danger">{t(error)}</p>}
          <div className="flex justify-end gap-2">
            <Button variant="secondary" onClick={() => setDialog(null)}>{t('cancel')}</Button>
            <Button disabled={mutation.isPending} onClick={() => run(dialog.type, { id: dialog.category._id, isActive: false })}>{t(dialog.type === 'remove' ? 'remove' : 'deactivate')}</Button>
          </div>
        </Modal>
      )}
    </PageContainer>
  );
}