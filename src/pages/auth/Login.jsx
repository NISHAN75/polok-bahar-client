import { useState } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { Eye, EyeOff } from 'lucide-react';
import Button from '../../components/ui/Button.jsx';
import Input from '../../components/ui/Input.jsx';
import Card from '../../components/ui/Card.jsx';
import Loading from '../../components/common/Loading.jsx';
import LanguageSwitcher from '../../components/common/LanguageSwitcher.jsx';
import { useAuth } from '../../hooks/useAuth.js';
import { useLanguage } from '../../hooks/useLanguage.js';

const schema = z.object({
  email: z.string().trim().pipe(z.email('badEmail')),
  password: z.string().min(1, 'needPassword'),
  remember: z.boolean(),
});
const errorKeys = { 400: 'badLogin', 401: 'badLogin', 403: 'disabled', 429: 'tooMany' };

export default function Login() {
  const { t } = useLanguage();
  const { user, loading, login } = useAuth();
  const location = useLocation();
  const [show, setShow] = useState(false);
  const { register, handleSubmit, setError, formState: { errors, isSubmitting } } = useForm({ resolver: zodResolver(schema), defaultValues: { email: '', password: '', remember: false } });
  const field = (name) => ({ ...register(name), label: t(name), error: errors[name] && t(errors[name].message) });

  if (loading) return <Loading />;
  if (user) return <Navigate to={location.state?.from ?? '/'} replace />;

  const submit = async (values) => {
    try { await login(values); } catch (error) {
      setError('root', { message: errorKeys[error.response?.status] ?? 'apiDown' });
    }
  };

  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-5 bg-sidebar p-4">
      <h1 className="text-center text-2xl font-bold text-accent">Polok Bahar Jewellers</h1>
      <Card className="w-full max-w-sm">
        <form noValidate onSubmit={handleSubmit(submit)} className="space-y-4">
          <Input type="email" autoComplete="username" {...field('email')} />
          <div>
            <Input type={show ? 'text' : 'password'} autoComplete="current-password" {...field('password')} />
            <button type="button" onClick={() => setShow(!show)} className="mt-1 flex items-center gap-1 text-sm text-muted">
              {show ? <EyeOff size={16} /> : <Eye size={16} />}{t(show ? 'hidePassword' : 'showPassword')}
            </button>
          </div>
          <label className="flex items-center gap-2 text-sm"><input type="checkbox" className="accent-primary" {...register('remember')} />{t('remember')}</label>
          {errors.root && <p role="alert" className="text-sm text-danger">{t(errors.root.message)}</p>}
          <Button type="submit" className="w-full" disabled={isSubmitting}>{t(isSubmitting ? 'loading' : 'login')}</Button>
        </form>
      </Card>
      <LanguageSwitcher />
    </main>
  );
}