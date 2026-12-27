import { useQuery } from '@tanstack/react-query';
import { useEffect, useMemo, useState } from 'react';
import LowStock from '../../components/common/LowStock.jsx';
import { MetalTabs, PURITIES_OF } from '../../components/common/Metal.jsx';
import PageContainer from '../../components/common/PageContainer.jsx';
import PageHeader from '../../components/common/PageHeader.jsx';
import { useLanguage } from '../../hooks/useLanguage.js';
import { listCategories } from '../../services/category.service.js';
import Movements from './Movements.jsx';
import StockItems from './StockItems.jsx';
import Summary from './Summary.jsx';
import { control } from './shared.jsx';

export default function Inventory() {
  const { t, language } = useLanguage();
  const [text, setText] = useState('');
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('');
  const [purity, setPurity] = useState('');
  const [metal, setMetal] = useState('gold');
  const categories = useQuery({ queryKey: ['categories', 'filter'], queryFn: () => listCategories({ status: 'all', limit: 50 }) });
  const filters = useMemo(() => ({ search, category, metal, purity }), [search, category, metal, purity]);

  useEffect(() => {
    const timer = setTimeout(() => setSearch(text), 350);
    return () => clearTimeout(timer);
  }, [text]);

  return (
    <PageContainer>
      <PageHeader title={t('inventory')} />
      <LowStock />
      <MetalTabs value={metal} onChange={(next) => { setMetal(next); setPurity(''); }} />
      <Summary metal={metal} />
      <div className="flex flex-wrap gap-2">
        <input type="search" value={text} onChange={(e) => setText(e.target.value)} placeholder={t('invSearch')} aria-label={t('invSearch')} className={`${control} min-w-0 flex-1`} />
        <select value={category} aria-label={t('pCategory')} onChange={(e) => setCategory(e.target.value)} className={control}>
          <option value="">{t('pAllCategories')}</option>
          {(categories.data?.data ?? []).map((c) => <option key={c._id} value={c._id}>{language === 'bn' ? c.nameBn : c.nameEn}</option>)}
        </select>
        <select value={purity} aria-label={t('purity')} onChange={(e) => setPurity(e.target.value)} className={control}>
          <option value="">{t('pAllPurities')}</option>
          {PURITIES_OF[metal].map((p) => <option key={p}>{p}</option>)}
        </select>
      </div>
      <StockItems filters={filters} />
      <Movements filters={filters} />
    </PageContainer>
  );
}