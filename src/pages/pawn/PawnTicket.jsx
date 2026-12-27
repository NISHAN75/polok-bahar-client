import { ImageOff } from 'lucide-react';
import { usePurityLabel } from '../../components/common/Metal.jsx';
import { useLanguage } from '../../hooks/useLanguage.js';
import { useShopName } from '../../hooks/useSettings.js';
import { money } from '../../utils/money.js';
import { gramsText } from '../../utils/weight.js';
import { Weight } from '../inventory/shared.jsx';
import { dmy, pointsToWeight } from './pawnUtils.js';

const Line = ({ label, children }) => (
  <p className="text-sm"><span className="font-semibold">{label}: </span>{children}</p>
);

// Printable pawn ticket. Plain black on white so it prints clearly.
export default function PawnTicket({ pawn }) {
  const purityLabel = usePurityLabel();
  const { t, language } = useLanguage();
  const shopName = useShopName();
  // Gold and silver weights are never added together.
  const totals = ['gold', 'silver'].map((metal) => [metal, pawn.items.filter((item) => (item.metal ?? 'gold') === metal).reduce((sum, item) => sum + item.points, 0)]).filter(([, points]) => points);
  const photos = pawn.items.map((item, index) => ({ item, index })).filter(({ item }) => item.image);
  const blank = <span className="inline-block w-48 border-b border-black align-bottom">&nbsp;</span>;

  return (
    <div className="print-area mx-auto w-full max-w-3xl space-y-4 border border-black bg-white p-6 text-black">
      <header className="border-b-2 border-black pb-2 text-center">
        <h2 className="text-2xl font-bold">{shopName}</h2>
        <p className="text-sm font-semibold uppercase tracking-wide">{t('pawnTicketTitle')}</p>
      </header>

      <div className="grid grid-cols-2 gap-2">
        <Line label={t('pawnSerial')}>{pawn.serialNo}</Line>
        <Line label={t('pawnTicket')}>{pawn.ticketNo}</Line>
        <Line label={t('pawnDate')}>{dmy(pawn.pawnDate)}</Line>
      </div>

      <section className="flex items-start justify-between gap-4 border-t border-black pt-3">
        <div className="space-y-1">
          <Line label={t('pawnCustomer')}>{pawn.customer.name}</Line>
          <Line label={t('pawnMobile')}>{pawn.customer.mobile}</Line>
          {pawn.customer.address && <Line label={t('pawnAddress')}>{pawn.customer.address}</Line>}
        </div>
        {pawn.customer.photo
          ? <img src={pawn.customer.photo} alt={t('pawnCustomerPhoto')} className="h-28 w-28 border border-black object-cover" />
          : <ImageOff className="h-28 w-28 border border-black p-8" aria-hidden="true" />}
      </section>

      <table className="w-full border-collapse text-left text-sm">
        <thead>
          <tr className="border-y border-black">
            <th className="px-1 py-1">{t('pawnNo')}</th><th className="px-1 py-1">{t('pawnItemName')}</th>
            <th className="px-1 py-1">{t('pawnPurity')}</th><th className="px-1 py-1">{t('pawnWeight')}</th>
          </tr>
        </thead>
        <tbody>
          {pawn.items.map((item, i) => (
            <tr key={item._id} className="border-b border-black/40 align-top">
              <td className="px-1 py-1">{i + 1}</td>
              <td className="px-1 py-1">{item.name}{item.description && <span className="block text-xs">{item.description}</span>}</td>
              <td className="px-1 py-1">{purityLabel(item.metal, item.purity) || '-'}</td>
              <td className="px-1 py-1"><Weight value={{ ...pointsToWeight(item.points), grams: gramsText(item.points) }} /></td>
            </tr>
          ))}
          {pawn.items.length > 1 && totals.map(([metal, total]) => (
              <tr key={metal} className="font-semibold"><td colSpan={3} className="px-1 py-1 text-right">{t('pawnTotalWeight')} ({t(`metal_${metal}`)})</td><td className="px-1 py-1"><Weight value={{ ...pointsToWeight(total), grams: gramsText(total) }} /></td></tr>
          ))}
        </tbody>
      </table>

      <div className="space-y-1 border-t border-black pt-3">
        <p className="text-lg font-bold">{t('pawnLoan')}: {money(pawn.loanAmount, language)}</p>
        {pawn.notes && <Line label={t('pawnNoteLabel')}>{pawn.notes}</Line>}
      </div>

      <section className="space-y-2 border-t border-black pt-3">
        <h3 className="font-semibold">{t('pawnInterest')}</h3>
        <p className="text-sm">{t('pawnInterestRate')}: {blank}</p>
        <p className="text-sm">{t('pawnInterestTerms')}: {blank}{blank}</p>
      </section>

      <div className="grid grid-cols-2 gap-12 pt-10 text-center text-sm">
        <p className="border-t border-black pt-1">{t('pawnSigCustomer')}</p>
        <p className="border-t border-black pt-1">{t('pawnSigShop')}</p>
      </div>

      {photos.length > 0 && (
        <section className="space-y-2 border-t border-black pt-3 [break-inside:avoid]">
          <h3 className="font-semibold">{t('pawnPhotos')}</h3>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
            {photos.map(({ item, index }) => (
              <figure key={item._id} className="space-y-1">
                <img src={item.image} alt={item.name} className="h-40 w-full border border-black object-contain" />
                <figcaption className="text-xs">{index + 1}. {item.name}</figcaption>
              </figure>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}