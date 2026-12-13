import { useLanguage } from '../../hooks/useLanguage.js';
import Card from '../ui/Card.jsx';
import EmptyState from './EmptyState.jsx';
import PageContainer from './PageContainer.jsx';
import PageHeader from './PageHeader.jsx';
export default function ModulePlaceholder({ titleKey }) {
  const { t } = useLanguage();
  return (
    <PageContainer>
      <PageHeader title={t(titleKey)} />
      <Card><EmptyState title={t('emptyTitle')} text={t('emptyText')} /></Card>
    </PageContainer>
  );
}
