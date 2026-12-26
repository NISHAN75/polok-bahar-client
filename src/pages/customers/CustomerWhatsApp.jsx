import { useState } from 'react';
import Button from '../../components/ui/Button.jsx';
import Modal from '../../components/ui/Modal.jsx';
import { useLanguage } from '../../hooks/useLanguage.js';
import { whatsappLink, whatsappNumber } from '../../utils/whatsapp.js';
import { control } from '../inventory/shared.jsx';

// Ready-made messages. Change the text here to suit the shop.
const TEMPLATES = {
  greeting: {
    label: { en: 'Greeting', bn: 'শুভেচ্ছা' },
    bn: (name) => `প্রিয় ${name},\nপলক বাহার জুয়েলার্স-এর পক্ষ থেকে আপনাকে শুভেচ্ছা।`,
    en: (name) => `Dear ${name},\nGreetings from Polok Bahar Jewellers.`,
  },
  collection: {
    label: { en: 'New collection', bn: 'নতুন কালেকশন' },
    bn: (name) => `প্রিয় ${name},\nপলক বাহার জুয়েলার্স-এ নতুন গহনার কালেকশন এসেছে। দেখতে আমাদের দোকানে আসুন।`,
    en: (name) => `Dear ${name},\nOur new jewellery collection has arrived at Polok Bahar Jewellers. Please visit our shop.`,
  },
  orderReady: {
    label: { en: 'Order ready', bn: 'অর্ডার প্রস্তুত' },
    bn: (name) => `প্রিয় ${name},\nআপনার অর্ডার প্রস্তুত। অনুগ্রহ করে পলক বাহার জুয়েলার্স থেকে সংগ্রহ করুন।`,
    en: (name) => `Dear ${name},\nYour order is ready. Please collect it from Polok Bahar Jewellers.`,
  },
};

// WhatsApp click-to-chat: opens WhatsApp with the message ready. The person still presses Send.
export default function CustomerWhatsApp({ customer, onClose }) {
  const { t, language } = useLanguage();
  const [template, setTemplate] = useState('greeting');
  const [messageLanguage, setMessageLanguage] = useState('bn');
  const [message, setMessage] = useState(() => TEMPLATES.greeting.bn(customer.name));
  const number = whatsappNumber(customer.mobile);
  const text = message.trim();

  const fill = (key, lang) => {
    setTemplate(key);
    setMessageLanguage(lang);
    setMessage(TEMPLATES[key][lang](customer.name));
  };
  const send = () => {
    window.open(whatsappLink(customer.mobile, text), '_blank', 'noopener,noreferrer');
    onClose();
  };

  return (
    <Modal title={t('cusWhatsApp')} onClose={onClose}>
      <p className="mb-3 text-sm">{customer.name} · {customer.mobile}</p>
      <div className="mb-3 flex flex-wrap gap-2">
        <select className={control} value={template} onChange={(e) => fill(e.target.value, messageLanguage)} aria-label={t('cusWaTemplate')}>
          {Object.entries(TEMPLATES).map(([key, item]) => <option key={key} value={key}>{item.label[language]}</option>)}
        </select>
        <select className={control} value={messageLanguage} onChange={(e) => fill(template, e.target.value)} aria-label={t('pawnWaLanguage')}>
          <option value="bn">বাংলা</option>
          <option value="en">English</option>
        </select>
      </div>
      <label htmlFor="cus-wa-text" className="mb-1 block text-sm font-medium">{t('pawnWaMessage')}</label>
      <textarea id="cus-wa-text" rows={6} maxLength={3000} value={message} onChange={(e) => setMessage(e.target.value)} className="w-full rounded-lg border border-line-strong bg-card px-3 py-2 text-sm" />
      {number
        ? <p className="mt-2 text-xs text-muted">{t('pawnWaHint')} (+{number})</p>
        : <p role="alert" className="mt-2 text-sm text-danger">{t('pawnWaBad')}</p>}
      <div className="mt-3 flex justify-end gap-2">
        <Button variant="secondary" onClick={onClose}>{t('cancel')}</Button>
        <Button disabled={!number || !text} onClick={send}>{t('pawnWaSend')}</Button>
      </div>
    </Modal>
  );
}