import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import Button from '../../components/ui/Button.jsx';
import Card from '../../components/ui/Card.jsx';
import Input from '../../components/ui/Input.jsx';
import { useLanguage } from '../../hooks/useLanguage.js';
import { saveSettings } from '../../services/settings.service.js';
import { control } from '../inventory/shared.jsx';
import { ErrorText } from '../purchases/common.jsx';
import { SECTIONS } from './fields.js';

export default function SettingsForm({ section, values, canManage, onDirty }) {
  const { t, followShopDefault } = useLanguage();
  const client = useQueryClient();
  const fields = SECTIONS[section];
  const current = (source) => Object.fromEntries(fields.map(([name]) => [name, source[name]]));
  const { register, handleSubmit, reset, formState: { errors, dirtyFields, isDirty } } = useForm({
    resolver: zodResolver(z.object(Object.fromEntries(fields.map(([name, , , , check]) => [name, check])))),
    defaultValues: current(values),
  });
  const save = useMutation({
    mutationFn: saveSettings,
    onSuccess: (data, { changes }) => {
      if (changes.defaultLanguage) followShopDefault(changes.defaultLanguage);
      reset(current(data[section]));
      client.setQueryData(['settings'], data);
      client.invalidateQueries({ queryKey: ['appSettings'] });
    },
  });
  useEffect(() => { onDirty(isDirty); }, [isDirty, onDirty]);

  const submit = (all) => {
    const changes = Object.fromEntries(Object.keys(dirtyFields).map((name) => [name, all[name]]));
    if (!Object.keys(changes).length) return;
    if (section === 'invoice' && !window.confirm(t('setConfirmInvoice'))) return;
    save.mutate({ section, changes });
  };

  const draw = ([name, label, type, extra]) => {
    const error = errors[name] && t(errors[name].message);
    if (type === 'checkbox') {
      return <label key={name} className="flex items-center gap-2 text-sm sm:col-span-2"><input type="checkbox" className="accent-primary" disabled={!canManage} {...register(name)} />{t(label)}</label>;
    }
    if (type === 'select' || type === 'textarea') {
      const { options, ...props } = extra;
      const Tag = type;
      return (
        <label key={name} className="block text-sm font-medium">{t(label)}
          <Tag className={`${control} mt-1 w-full font-normal`} rows={type === 'textarea' ? 3 : undefined} disabled={!canManage} {...props} {...register(name)}>
            {options?.map(([value, shown]) => <option key={value} value={value}>{shown}</option>)}
          </Tag>
        </label>
      );
    }
    return <Input key={name} type={type} label={t(label)} error={error} disabled={!canManage} {...extra} {...register(name)} />;
  };

  return (
    <Card>
      <form noValidate className="space-y-4" onSubmit={handleSubmit(submit)}>
        <div className="grid gap-3 sm:grid-cols-2">{fields.map(draw)}</div>
        {section === 'invoice' && <p className="rounded-lg bg-tint p-2 text-sm">{t('setInvoiceNote')}</p>}
        <ErrorText error={save.error} />
        {save.isSuccess && !isDirty && <p role="status" className="text-sm">{t('saved')}</p>}
        {canManage && <Button type="submit" disabled={!isDirty || save.isPending}>{t(save.isPending ? 'loading' : 'setSave')}</Button>}
      </form>
    </Card>
  );
}
