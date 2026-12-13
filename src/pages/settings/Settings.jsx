import { useQuery } from '@tanstack/react-query';
import Button from '../../components/ui/Button.jsx';
import Card from '../../components/ui/Card.jsx';
import Loading from '../../components/common/Loading.jsx';
import PageContainer from '../../components/common/PageContainer.jsx';
import PageHeader from '../../components/common/PageHeader.jsx';
import { useLanguage } from '../../hooks/useLanguage.js';
import { getHealth } from '../../services/health.service.js';

export default function Settings() {
  const { t } = useLanguage();
  const { data, isError, isFetching, refetch } = useQuery({ queryKey: ['health'], queryFn: getHealth, retry: false });
  return (
    <PageContainer>
      <PageHeader title={t('settings')} />
      <Card title={t('apiTest')}>
        {isFetching ? <Loading /> : (
          <div role="status" className="mb-3 text-sm">
            {isError ? <p className="text-red-700">{t('apiDown')}</p> : (
              <>
                <p>{t('apiUp')}</p>
                <p>{t(data?.database === 'connected' ? 'dbUp' : 'dbDown')}</p>
              </>
            )}
          </div>
        )}
        <Button variant="secondary" disabled={isFetching} onClick={() => refetch()}>{t('retest')}</Button>
      </Card>
    </PageContainer>
  );
}
