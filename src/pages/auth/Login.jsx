import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import Button from '../../components/ui/Button.jsx';
import Input from '../../components/ui/Input.jsx';
import Card from '../../components/ui/Card.jsx';
import LanguageSwitcher from '../../components/common/LanguageSwitcher.jsx';
import { useLanguage } from '../../hooks/useLanguage.js';

const schema = z.object({ email: z.email('badEmail'), password: z.string().min(6, 'badPassword') });

export default function Login() {
  const { t } = useLanguage();
  const { register, handleSubmit, formState: { errors, isSubmitSuccessful } } = useForm({ resolver: zodResolver(schema), defaultValues: { email: '', password: '' } });
  const field = (name) => ({ ...register(name), label: t(name), error: errors[name] && t(errors[name].message) });
  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-5 bg-side p-4">
      <h1 className="text-center text-2xl font-bold text-gold">Polok Bahar Jewellers</h1>
      <Card className="w-full max-w-sm">
        <form noValidate onSubmit={handleSubmit(() => {})} className="space-y-4">
          <Input type="email" autoComplete="username" {...field('email')} />
          <Input type="password" autoComplete="current-password" {...field('password')} />
          <Button type="submit" className="w-full">{t('login')}</Button>
          {isSubmitSuccessful && <p role="status" className="text-sm text-gold-ink">{t('loginNote')}</p>}
        </form>
      </Card>
      <LanguageSwitcher />
    </main>
  );
}
