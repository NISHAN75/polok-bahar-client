import { usePurityLabel } from '../../components/common/Metal.jsx';
import { useLanguage } from '../../hooks/useLanguage.js';
import { money } from '../../utils/money.js';
import { Weight } from '../inventory/shared.jsx';

const formatDate = (value, format, language) => {
  const parts = new Intl.DateTimeFormat(language === 'bn' ? 'bn-BD' : 'en-GB', { day: '2-digit', month: '2-digit', year: 'numeric', timeZone: 'Asia/Dhaka' }).formatToParts(new Date(value));
  const get = (type) => parts.find((p) => p.type === type).value;
  return format.replace('DD', get('day')).replace('MM', get('month')).replace('YYYY', get('year'));
};

// Only visible on paper. The figures come from the saved invoice; the heading uses the current shop settings.
export default function InvoicePrint({ invoice, settings }) {
  const purityLabel = usePurityLabel();
  const { t, language } = useLanguage();
  const { general, invoice: options, regional, logo } = settings;
  const bn = language === 'bn';
  const footer = bn ? options.footerBn || options.footerEn : options.footerEn || options.footerBn;
  const thermal = options.paperSize === 'thermal';
  const customer = invoice.isWalkIn ? t('posWalkIn') : [invoice.customer.name, invoice.customer.phone, invoice.customer.address].filter(Boolean).join(', ');

  return (
    <div className={`print-area hidden print:block ${thermal ? 'text-xs' : 'text-sm'}`}>
      <style>{`@media print { @page { size: ${thermal ? '80mm 297mm' : 'A4'}; margin: ${thermal ? '3mm' : '12mm'}; } }`}</style>
      <header className="border-b pb-2 text-center">
        {options.showLogo && logo && <img src={logo} alt="" className="mx-auto h-16 object-contain" />}
        <p className="text-lg font-bold">{bn ? general.shopNameBn : general.shopNameEn}</p>
        {options.showAddress && general.address && <p>{general.address}</p>}
        {options.showPhone && general.mobile && <p>{general.mobile}</p>}
        {[general.email, general.website].filter(Boolean).map((line) => <p key={line}>{line}</p>)}
      </header>
      <p className="mt-2 flex flex-wrap justify-between gap-2"><b>{invoice.invoiceNo}</b><span>{formatDate(invoice.createdAt, regional.dateFormat, language)}</span></p>
      {options.showCustomer && <p>{t('posCustomer')}: {customer}</p>}
      {invoice.status === 'cancelled' && <p className="text-center text-lg font-bold">{t('posCancelled')}</p>}
      <ul className="mt-2 divide-y border-y">
        {invoice.items.map((line) => (
          <li key={line.item} className="flex break-inside-avoid justify-between gap-2 py-2">
            <div>
              <p className="font-semibold">{line.productName[language]} #{line.serial} · {purityLabel(line.metal, line.purity)}</p>
              <Weight value={line.weight} />
            </div>
            <span className="tabular-nums">{money(line.total, language)}</span>
          </li>
        ))}
      </ul>
      <p className="mt-2 flex justify-between text-base font-bold"><span>{t('posGrand')}</span><span>{money(invoice.grandTotal, language)}</span></p>
      {footer && <p className="mt-4 whitespace-pre-line text-center">{footer}</p>}
    </div>
  );
}
