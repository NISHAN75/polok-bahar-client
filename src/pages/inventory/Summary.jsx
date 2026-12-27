import { useQuery } from '@tanstack/react-query';
import Card from '../../components/ui/Card.jsx';
import Table from '../../components/ui/Table.jsx';
import { useLanguage } from '../../hooks/useLanguage.js';
import { useSettings } from '../../hooks/useSettings.js';
import { getSummary } from '../../services/inventory.service.js';
import { formatNumber } from '../../utils/format.js';
import { State, Weight } from './shared.jsx';

export default function Summary({ metal }) {
  const { t, language } = useLanguage();
  const query = useQuery({ queryKey: ['inventory', 'summary', metal], queryFn: () => getSummary(metal), retry: false });
  const data = query.data;
  const showBreakdown = useSettings()?.inventory.showBreakdown !== false;
  const n = (value) => formatNumber(value, language);
  const pieces = (row) => `${n(row.pieces)} ${t('invPieceUnit')}`;
  const columns = (first) => [{ key: 'name', label: t(first) }, { key: 'count', label: t('invPieceCount') }, { key: 'weight', label: t('invWeightCol') }];
  const row = (id, name, source) => ({ id, name, count: n(source.pieces), weight: <Weight value={source} /> });

  return (
    <State query={query}>
      {data && (
        <div className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <Card title={t('invWeight')}><div className="text-lg font-bold"><Weight value={data.available} /></div></Card>
            <Card title={t('invPieces')}><p className="text-2xl font-bold">{n(data.available.pieces)}</p></Card>
            {[['invIn', data.stockIn], ['invOut', data.stockOut]].map(([key, value]) => (
              <Card key={key} title={t(key)}><div className="font-bold"><Weight value={value} /></div><p className="text-sm text-muted">{pieces(value)}</p></Card>
            ))}
          </div>
          {data.adjustment.pieces > 0 && (
            <div className="rounded-lg bg-tint p-3 text-sm">{t('invAdjust')}: <Weight value={data.adjustment} sign={data.adjustment.sign} /></div>
          )}
          {showBreakdown && <div className="grid gap-4 lg:grid-cols-2">
            <Card title={t('invByPurity')}>
              <Table columns={columns('purity')} rows={data.purities.map((p) => row(p.purity, p.purity, p))} />
            </Card>
            <Card title={t('invByCategory')}>
              {data.categories.length
                ? <Table columns={columns('pCategory')} rows={data.categories.map((c) => row(c._id, language === 'bn' ? c.nameBn : c.nameEn, c))} />
                : <p className="text-sm text-muted">{t('invEmpty')}</p>}
            </Card>
          </div>}
        </div>
      )}
    </State>
  );
}