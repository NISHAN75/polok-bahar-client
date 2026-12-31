import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { ShieldAlert } from 'lucide-react';
import { useNavigate, useParams } from 'react-router-dom';
import EmptyState from '../../components/common/EmptyState.jsx';
import Loading from '../../components/common/Loading.jsx';
import PageContainer from '../../components/common/PageContainer.jsx';
import PageHeader from '../../components/common/PageHeader.jsx';
import Button from '../../components/ui/Button.jsx';
import Card from '../../components/ui/Card.jsx';
import { useAuth } from '../../hooks/useAuth.js';
import { useLanguage } from '../../hooks/useLanguage.js';
import { getProduct, saveProduct } from '../../services/product.service.js';
import ProductForm from './ProductForm.jsx';
import { useProductBook } from './useProductBook.js';

export default function ProductFormPage() {
  const { id } = useParams();
  const { t } = useLanguage();
  const { user } = useAuth();
  const { book, base } = useProductBook();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const product = useQuery({ queryKey: ['products', id], queryFn: () => getProduct(id), enabled: !!id, retry: false });
  const done = (productId, notice) => {
    queryClient.invalidateQueries({ queryKey: ['products'] });
    navigate(`${base}/${productId}`, { state: { notice } });
  };
  const mutation = useMutation({
    mutationFn: saveProduct,
    onSuccess: (productId) => done(productId, 'saved'),
    // The product is saved, but its pieces or pictures were not.
    onError: (failure) => { if (failure.itemsFailed || failure.imageFailed) done(failure.productId, failure.itemsFailed ? 'itemsError' : 'imageError'); },
  });
  const partial = mutation.error?.itemsFailed || mutation.error?.imageFailed;
  const error = mutation.error && !partial && (mutation.error.response?.status === 409 ? 'pDuplicate' : 'failed');

  if (!user.permissions.includes(id ? 'products:update' : 'products:create')) return <EmptyState icon={ShieldAlert} title={t('noAccess')} />;
  return (
    <PageContainer>
      <PageHeader title={t(id ? 'pEdit' : 'pAdd')} />
      <Card>
        {id && product.isPending && <Loading />}
        {id && product.isError && <EmptyState title={t(product.error.response?.status === 404 ? 'pNotFound' : 'pLoadError')} action={<Button variant="secondary" onClick={() => navigate(base)}>{t('pBack')}</Button>} />}
        {(!id || product.isSuccess) && (
          <ProductForm key={product.data?._id} product={product.data} pending={mutation.isPending} error={error}
            onSave={(values) => { if (!mutation.isPending) mutation.mutate(id ? values : { ...values, values: { ...values.values, book } }); }} onCancel={() => navigate(id ? `${base}/${id}` : base)} />
        )}
      </Card>
    </PageContainer>
  );
}
