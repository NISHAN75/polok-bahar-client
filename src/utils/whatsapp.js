const BANGLA_DIGITS = '০১২৩৪৫৬৭৮৯';

// Same clean-up the server does when it saves a mobile number: Bangla digits to 0-9, no spaces or brackets,
// and a Bangladesh number written with +880 / 880 / 00880 becomes 01XXXXXXXXX.
export function cleanMobile(value) {
  return String(value ?? '')
    .replace(/[০-৯]/g, (digit) => BANGLA_DIGITS.indexOf(digit))
    .replace(/[\s()-]/g, '')
    .replace(/^(\+|00)?880(?=1)/, '0');
}

// A number WhatsApp can open, in international form without "+": 8801XXXXXXXXX for Bangladesh,
// or the digits of a +country number. Returns '' when the number is not complete or not valid.
export function whatsappNumber(value) {
  const number = cleanMobile(value);
  if (/^01[3-9]\d{8}$/.test(number)) return `88${number}`; // Bangladesh mobile: 11 digits starting 013-019
  if (/^\+[1-9]\d{7,14}$/.test(number)) return number.slice(1); // another country, written with +
  return '';
}

// Click-to-chat link: opens WhatsApp with the message ready. The person still presses Send, nothing is sent automatically.
export const whatsappLink = (mobile, message) => {
  const number = whatsappNumber(mobile);
  return number ? `https://wa.me/${number}?text=${encodeURIComponent(message)}` : '';
};