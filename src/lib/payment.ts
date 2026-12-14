/**
 * MOCK PAYMENT GATEWAY — chỉ dùng cho demo.
 * Không gửi dữ liệu đi đâu cả, không lưu số thẻ. Chỉ chấp nhận số thẻ TEST bên dưới,
 * mọi số thẻ khác đều bị từ chối để tránh người dùng nhập thẻ thật.
 */

export type PaymentMethod = 'cod' | 'qr' | 'card';

export const TEST_CARDS = {
  '4242424242424242': { outcome: 'success', label: 'Thanh toán thành công' },
  '4000000000003220': { outcome: 'otp', label: 'Yêu cầu xác thực OTP (mã 123456)' },
  '4000000000000002': { outcome: 'declined', label: 'Bị ngân hàng từ chối' },
  '4000000000009995': { outcome: 'insufficient', label: 'Không đủ số dư' },
} as const;

export const TEST_OTP = '123456';

type TestCard = keyof typeof TEST_CARDS;

export interface CardInput {
  number: string;
  name: string;
  expiry: string; // MM/YY
  cvc: string;
}

export type ChargeResult =
  | { status: 'succeeded'; transactionId: string }
  | { status: 'requires_otp'; challengeId: string }
  | { status: 'failed'; message: string };

const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));
const txId = (prefix: string) => `${prefix}_${Date.now().toString(36).toUpperCase()}${Math.random().toString(36).slice(2, 6).toUpperCase()}`;

export const digits = (s: string) => s.replace(/\D/g, '');

export function formatCardNumber(v: string) {
  return digits(v).slice(0, 16).replace(/(\d{4})(?=\d)/g, '$1 ');
}

export function formatExpiry(v: string) {
  const d = digits(v).slice(0, 4);
  return d.length > 2 ? `${d.slice(0, 2)}/${d.slice(2)}` : d;
}

export function luhn(num: string) {
  let sum = 0;
  let dbl = false;
  for (let i = num.length - 1; i >= 0; i--) {
    let n = Number(num[i]);
    if (dbl) {
      n *= 2;
      if (n > 9) n -= 9;
    }
    sum += n;
    dbl = !dbl;
  }
  return num.length >= 12 && sum % 10 === 0;
}

export function cardBrand(num: string): 'visa' | 'mastercard' | 'jcb' | null {
  const d = digits(num);
  if (/^4/.test(d)) return 'visa';
  if (/^(5[1-5]|2[2-7])/.test(d)) return 'mastercard';
  if (/^35/.test(d)) return 'jcb';
  return null;
}

export function validateCard(card: CardInput): Partial<Record<keyof CardInput, string>> {
  const errors: Partial<Record<keyof CardInput, string>> = {};
  const num = digits(card.number);
  if (!luhn(num)) errors.number = 'Số thẻ không hợp lệ';
  else if (!(num in TEST_CARDS)) errors.number = 'Bản demo chỉ nhận thẻ test — không nhập thẻ thật';
  if (card.name.trim().length < 3) errors.name = 'Nhập tên in trên thẻ';
  const [mm, yy] = card.expiry.split('/').map(Number);
  const now = new Date();
  const exp = new Date(2000 + (yy || 0), mm || 0, 0, 23, 59);
  if (!mm || mm < 1 || mm > 12 || !yy || exp < now) errors.expiry = 'Hết hạn hoặc sai định dạng';
  if (!/^\d{3,4}$/.test(card.cvc)) errors.cvc = 'CVC 3–4 số';
  return errors;
}

export async function chargeCard(card: CardInput, _amount: number): Promise<ChargeResult> {
  await wait(1400);
  const num = digits(card.number) as TestCard;
  const test = TEST_CARDS[num];
  if (!test) return { status: 'failed', message: 'Thẻ không được hỗ trợ trong chế độ demo.' };
  switch (test.outcome) {
    case 'success':
      return { status: 'succeeded', transactionId: txId('ch') };
    case 'otp':
      return { status: 'requires_otp', challengeId: txId('3ds') };
    case 'declined':
      return { status: 'failed', message: 'Ngân hàng phát hành đã từ chối giao dịch. Vui lòng thử thẻ khác.' };
    case 'insufficient':
      return { status: 'failed', message: 'Tài khoản không đủ số dư.' };
  }
}

export async function confirmOtp(_challengeId: string, otp: string): Promise<ChargeResult> {
  await wait(1000);
  return otp === TEST_OTP
    ? { status: 'succeeded', transactionId: txId('ch') }
    : { status: 'failed', message: 'Mã OTP không đúng.' };
}

/** Giả lập webhook ngân hàng báo đã nhận chuyển khoản. */
export async function confirmBankTransfer(_ref: string): Promise<ChargeResult> {
  await wait(1800);
  return { status: 'succeeded', transactionId: txId('bt') };
}

export function createOrderCode() {
  const d = new Date();
  const ymd = `${String(d.getFullYear()).slice(2)}${String(d.getMonth() + 1).padStart(2, '0')}${String(d.getDate()).padStart(2, '0')}`;
  return `SJ${ymd}-${Math.floor(1000 + Math.random() * 9000)}`;
}
