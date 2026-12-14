import { useEffect, useMemo, useState } from 'react';
import QRCode from 'qrcode';
import { AlertTriangle, ArrowLeft, Banknote, Check, CreditCard, Loader2, Lock, QrCode, ShieldCheck } from 'lucide-react';
import { formatVND, type Totals } from '../lib/pricing';
import {
  TEST_CARDS,
  TEST_OTP,
  cardBrand,
  chargeCard,
  confirmBankTransfer,
  confirmOtp,
  createOrderCode,
  digits,
  formatCardNumber,
  formatExpiry,
  validateCard,
  type CardInput,
  type PaymentMethod,
} from '../lib/payment';
import { useStore, type CartItem } from '../store/store';
import { Modal } from './ui';

type Step = 'info' | 'payment' | 'otp' | 'qr' | 'success';

interface Customer {
  name: string;
  phone: string;
  email: string;
  address: string;
  note: string;
}

interface Order {
  code: string;
  customer: Customer;
  items: CartItem[];
  totals: Totals;
  promoCode: string | null;
  method: PaymentMethod;
  transactionId?: string;
  createdAt: string;
}

const METHOD_LABEL: Record<PaymentMethod, string> = {
  cod: 'Thanh toán khi nhận hàng (COD)',
  qr: 'Chuyển khoản QR (giả lập)',
  card: 'Thẻ quốc tế (giả lập)',
};

const PHONE_RE = /^(0|\+84)(3|5|7|8|9)\d{8}$/;
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function saveOrder(order: Order) {
  try {
    const key = 'spacejump.orders.v1';
    const list = JSON.parse(localStorage.getItem(key) ?? '[]') as Order[];
    localStorage.setItem(key, JSON.stringify([order, ...list].slice(0, 20)));
  } catch {
    /* ignore */
  }
}

export function Checkout() {
  const { checkoutOpen, setCheckoutOpen, items, totals, promoCode, clear } = useStore();
  const [step, setStep] = useState<Step>('info');
  const [customer, setCustomer] = useState<Customer>({ name: '', phone: '', email: '', address: '', note: '' });
  const [method, setMethod] = useState<PaymentMethod>('cod');
  const [order, setOrder] = useState<Order | null>(null);

  // Reset khi mở lại
  useEffect(() => {
    if (checkoutOpen && step === 'success') {
      setStep('info');
      setOrder(null);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [checkoutOpen]);

  const draftOrder = useMemo<Order>(
    () => ({ code: order?.code ?? createOrderCode(), customer, items, totals, promoCode, method, createdAt: new Date().toISOString() }),
    // mã đơn chỉ tạo 1 lần mỗi phiên checkout
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [checkoutOpen, order?.code],
  );

  const finish = (transactionId?: string) => {
    const final: Order = { ...draftOrder, customer, items, totals, promoCode, method, transactionId, createdAt: new Date().toISOString() };
    saveOrder(final);
    setOrder(final);
    clear();
    setStep('success');
  };

  const busyStep = step === 'otp' || step === 'qr';
  const close = () => setCheckoutOpen(false);

  if (!checkoutOpen) return null;

  return (
    <Modal open onClose={close} label="Thanh toán" className="max-w-4xl" dismissable={!busyStep}>
      {step === 'success' && order ? (
        <Success order={order} onClose={close} />
      ) : (
        <div className="grid max-h-[94vh] overflow-y-auto md:grid-cols-[1fr_340px]">
          <div className="p-6 sm:p-8">
            <Stepper step={step} />
            {step === 'info' && <InfoStep value={customer} onChange={setCustomer} onNext={() => setStep('payment')} />}
            {step === 'payment' && (
              <PaymentStep
                method={method}
                setMethod={setMethod}
                total={totals.total}
                onBack={() => setStep('info')}
                onCod={() => finish()}
                onQr={() => setStep('qr')}
                onCardSuccess={(tx) => finish(tx)}
                onOtp={() => setStep('otp')}
              />
            )}
            {step === 'otp' && <OtpStep total={totals.total} onCancel={() => setStep('payment')} onSuccess={(tx) => finish(tx)} />}
            {step === 'qr' && <QrStep orderCode={draftOrder.code} total={totals.total} onCancel={() => setStep('payment')} onPaid={(tx) => finish(tx)} />}
          </div>
          <Summary items={items} totals={totals} promoCode={promoCode} />
        </div>
      )}
    </Modal>
  );
}

function Stepper({ step }: { step: Step }) {
  const idx = step === 'info' ? 0 : 1;
  return (
    <ol className="mb-6 flex items-center gap-3 text-xs font-extrabold uppercase tracking-wider">
      {['Giao hàng', 'Thanh toán', 'Hoàn tất'].map((s, i) => (
        <li key={s} className="flex items-center gap-2">
          <span className={`grid size-6 place-items-center rounded-full text-[11px] ${i < idx ? 'bg-carbon text-white' : i === idx ? 'bg-flame text-white' : 'bg-line text-muted'}`}>
            {i < idx ? <Check className="size-3.5" /> : i + 1}
          </span>
          <span className={i === idx ? 'text-carbon' : 'text-muted'}>{s}</span>
          {i < 2 && <span className="h-px w-6 bg-line" />}
        </li>
      ))}
    </ol>
  );
}

function Field({ id, label, error, children }: { id: string; label: string; error?: string; children: React.ReactNode }) {
  return (
    <div>
      <label htmlFor={id} className="label">
        {label}
      </label>
      {children}
      {error && (
        <p id={`${id}-err`} className="mt-1 text-xs font-semibold text-red-600">
          {error}
        </p>
      )}
    </div>
  );
}

function InfoStep({ value, onChange, onNext }: { value: Customer; onChange: (c: Customer) => void; onNext: () => void }) {
  const [errors, setErrors] = useState<Partial<Record<keyof Customer, string>>>({});
  const set = (k: keyof Customer) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => onChange({ ...value, [k]: e.target.value });

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const err: typeof errors = {};
    if (value.name.trim().length < 2) err.name = 'Vui lòng nhập họ tên';
    if (!PHONE_RE.test(value.phone.replace(/[\s.]/g, ''))) err.phone = 'Số điện thoại Việt Nam không hợp lệ';
    if (value.email && !EMAIL_RE.test(value.email)) err.email = 'Email không hợp lệ';
    if (value.address.trim().length < 10) err.address = 'Nhập địa chỉ đầy đủ (số nhà, đường, phường, quận, tỉnh)';
    setErrors(err);
    if (!Object.keys(err).length) onNext();
  };

  const cls = (k: keyof Customer) => `field ${errors[k] ? 'field-error' : ''}`;

  return (
    <form onSubmit={submit} noValidate className="space-y-4">
      <h3 className="font-display text-2xl font-bold uppercase italic">Thông tin giao hàng</h3>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field id="c-name" label="Họ tên *" error={errors.name}>
          <input id="c-name" autoComplete="name" value={value.name} onChange={set('name')} className={cls('name')} placeholder="Nguyễn Văn A" aria-invalid={!!errors.name} />
        </Field>
        <Field id="c-phone" label="Số điện thoại *" error={errors.phone}>
          <input id="c-phone" type="tel" inputMode="tel" autoComplete="tel" value={value.phone} onChange={set('phone')} className={cls('phone')} placeholder="09xx xxx xxx" aria-invalid={!!errors.phone} />
        </Field>
      </div>
      <Field id="c-email" label="Email (nhận xác nhận đơn)" error={errors.email}>
        <input id="c-email" type="email" autoComplete="email" value={value.email} onChange={set('email')} className={cls('email')} placeholder="ban@email.com" aria-invalid={!!errors.email} />
      </Field>
      <Field id="c-address" label="Địa chỉ nhận hàng *" error={errors.address}>
        <textarea id="c-address" rows={2} autoComplete="street-address" value={value.address} onChange={set('address')} className={cls('address')} placeholder="Số nhà, đường, phường/xã, quận/huyện, tỉnh/thành" aria-invalid={!!errors.address} />
      </Field>
      <Field id="c-note" label="Ghi chú (size combo đội, giờ giao…)">
        <input id="c-note" value={value.note} onChange={set('note')} className="field" placeholder="VD: chia 5 đôi M, 5 đôi L" />
      </Field>
      <button className="btn-primary w-full py-4 text-base">Tiếp tục thanh toán</button>
    </form>
  );
}

function PaymentStep({
  method,
  setMethod,
  total,
  onBack,
  onCod,
  onQr,
  onCardSuccess,
  onOtp,
}: {
  method: PaymentMethod;
  setMethod: (m: PaymentMethod) => void;
  total: number;
  onBack: () => void;
  onCod: () => void;
  onQr: () => void;
  onCardSuccess: (tx: string) => void;
  onOtp: () => void;
}) {
  const [card, setCard] = useState<CardInput>({ number: '', name: '', expiry: '', cvc: '' });
  const [errors, setErrors] = useState<Partial<Record<keyof CardInput, string>>>({});
  const [loading, setLoading] = useState(false);
  const [failure, setFailure] = useState<string | null>(null);

  const pay = async () => {
    setFailure(null);
    if (method === 'cod') return onCod();
    if (method === 'qr') return onQr();
    const err = validateCard(card);
    setErrors(err);
    if (Object.keys(err).length) return;
    setLoading(true);
    const res = await chargeCard(card, total);
    setLoading(false);
    if (res.status === 'succeeded') onCardSuccess(res.transactionId);
    else if (res.status === 'requires_otp') onOtp();
    else setFailure(res.message);
  };

  const brand = cardBrand(card.number);
  const options: { id: PaymentMethod; icon: typeof Banknote; title: string; sub: string }[] = [
    { id: 'cod', icon: Banknote, title: 'COD', sub: 'Trả tiền khi nhận hàng' },
    { id: 'qr', icon: QrCode, title: 'Chuyển khoản QR', sub: 'Xác nhận tự động' },
    { id: 'card', icon: CreditCard, title: 'Thẻ Visa / Master', sub: 'Bảo mật 3-D Secure' },
  ];

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <h3 className="font-display text-2xl font-bold uppercase italic">Phương thức thanh toán</h3>
        <button onClick={onBack} className="flex items-center gap-1 text-xs font-bold text-muted hover:text-flame">
          <ArrowLeft className="size-4" /> Sửa địa chỉ
        </button>
      </div>

      <div className="grid gap-3 sm:grid-cols-3" role="radiogroup" aria-label="Phương thức thanh toán">
        {options.map(({ id, icon: Icon, title, sub }) => (
          <button
            key={id}
            role="radio"
            aria-checked={method === id}
            onClick={() => {
              setMethod(id);
              setFailure(null);
            }}
            className={`flex items-start gap-3 rounded-xl border-2 p-3.5 text-left transition ${method === id ? 'border-flame bg-flame/5' : 'border-line bg-court hover:border-carbon/30'}`}
          >
            <Icon className={`mt-0.5 size-5 shrink-0 ${method === id ? 'text-flame' : 'text-muted'}`} />
            <span>
              <span className="block text-sm font-extrabold">{title}</span>
              <span className="block text-[11px] text-muted">{sub}</span>
            </span>
          </button>
        ))}
      </div>

      {method !== 'cod' && (
        <div className="flex gap-2.5 rounded-xl border border-amber-300 bg-amber-50 p-3 text-xs text-amber-900">
          <AlertTriangle className="size-4 shrink-0" />
          <p>
            <b>Chế độ demo</b> — không có giao dịch thật nào được thực hiện và không dữ liệu nào rời khỏi trình duyệt.
            {method === 'card' && ' Chỉ dùng thẻ test bên dưới, không nhập thẻ thật.'}
          </p>
        </div>
      )}

      {method === 'card' && (
        <div className="space-y-4 rounded-xl border border-line p-4">
          <div>
            <span className="label">Thẻ test (bấm để điền)</span>
            <div className="flex flex-wrap gap-2">
              {Object.entries(TEST_CARDS).map(([num, t]) => (
                <button
                  key={num}
                  type="button"
                  onClick={() => {
                    setCard({ number: formatCardNumber(num), name: 'NGUYEN VAN A', expiry: '12/30', cvc: '123' });
                    setErrors({});
                    setFailure(null);
                  }}
                  className="rounded-lg border border-line bg-court px-2.5 py-1.5 text-left text-[11px] hover:border-flame"
                >
                  <span className="block font-mono font-bold">•••• {num.slice(-4)}</span>
                  <span className="text-muted">{t.label}</span>
                </button>
              ))}
            </div>
          </div>
          <Field id="cc-num" label="Số thẻ" error={errors.number}>
            <div className="relative">
              <input
                id="cc-num"
                inputMode="numeric"
                autoComplete="off"
                value={card.number}
                onChange={(e) => setCard({ ...card, number: formatCardNumber(e.target.value) })}
                className={`field pr-16 font-mono ${errors.number ? 'field-error' : ''}`}
                placeholder="4242 4242 4242 4242"
              />
              {brand && <span className="absolute right-3 top-1/2 -translate-y-1/2 rounded bg-carbon px-1.5 py-0.5 text-[10px] font-extrabold uppercase text-white">{brand}</span>}
            </div>
          </Field>
          <Field id="cc-name" label="Tên trên thẻ" error={errors.name}>
            <input id="cc-name" autoComplete="off" value={card.name} onChange={(e) => setCard({ ...card, name: e.target.value.toUpperCase() })} className={`field uppercase ${errors.name ? 'field-error' : ''}`} placeholder="NGUYEN VAN A" />
          </Field>
          <div className="grid grid-cols-2 gap-4">
            <Field id="cc-exp" label="Hết hạn" error={errors.expiry}>
              <input id="cc-exp" inputMode="numeric" autoComplete="off" value={card.expiry} onChange={(e) => setCard({ ...card, expiry: formatExpiry(e.target.value) })} className={`field font-mono ${errors.expiry ? 'field-error' : ''}`} placeholder="MM/YY" />
            </Field>
            <Field id="cc-cvc" label="CVC" error={errors.cvc}>
              <input id="cc-cvc" inputMode="numeric" autoComplete="off" value={card.cvc} onChange={(e) => setCard({ ...card, cvc: digits(e.target.value).slice(0, 4) })} className={`field font-mono ${errors.cvc ? 'field-error' : ''}`} placeholder="123" />
            </Field>
          </div>
        </div>
      )}

      {failure && (
        <div role="alert" className="flex gap-2.5 rounded-xl border border-red-200 bg-red-50 p-3 text-sm font-semibold text-red-700">
          <AlertTriangle className="size-5 shrink-0" /> {failure}
        </div>
      )}

      <button onClick={pay} disabled={loading} className="btn-primary w-full py-4 text-base">
        {loading ? (
          <>
            <Loader2 className="size-5 animate-spin" /> Đang xử lý…
          </>
        ) : method === 'cod' ? (
          'Đặt hàng'
        ) : (
          <>
            <Lock className="size-4" /> Thanh toán {formatVND(total)}
          </>
        )}
      </button>
      <p className="flex items-center justify-center gap-1.5 text-[11px] text-muted">
        <ShieldCheck className="size-3.5" /> Mô phỏng cổng thanh toán — sẵn sàng thay bằng tích hợp thật (VNPay, Stripe…)
      </p>
    </div>
  );
}

function OtpStep({ total, onCancel, onSuccess }: { total: number; onCancel: () => void; onSuccess: (tx: string) => void }) {
  const [otp, setOtp] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  return (
    <form
      className="mx-auto max-w-sm space-y-5 text-center"
      onSubmit={async (e) => {
        e.preventDefault();
        setLoading(true);
        setError(null);
        const res = await confirmOtp('challenge', otp);
        setLoading(false);
        if (res.status === 'succeeded') onSuccess(res.transactionId);
        else if (res.status === 'failed') setError(res.message);
      }}
    >
      <span className="mx-auto grid size-14 place-items-center rounded-2xl bg-cobalt text-white">
        <ShieldCheck className="size-7" />
      </span>
      <div>
        <h3 className="font-display text-2xl font-bold uppercase italic">Xác thực 3-D Secure</h3>
        <p className="mt-1 text-sm text-muted">
          Nhập mã OTP ngân hàng gửi để xác nhận thanh toán <b className="text-carbon">{formatVND(total)}</b>.
        </p>
        <p className="mt-2 text-xs text-muted">
          Mã demo: <code className="rounded bg-court px-1.5 font-mono font-bold">{TEST_OTP}</code>
        </p>
      </div>
      <label htmlFor="otp" className="sr-only">
        Mã OTP
      </label>
      <input
        id="otp"
        autoFocus
        inputMode="numeric"
        autoComplete="one-time-code"
        value={otp}
        onChange={(e) => setOtp(digits(e.target.value).slice(0, 6))}
        className="field text-center font-mono text-2xl tracking-[0.5em]"
        placeholder="••••••"
      />
      {error && <p className="text-sm font-semibold text-red-600">{error}</p>}
      <button disabled={otp.length !== 6 || loading} className="btn-primary w-full py-3.5">
        {loading ? <Loader2 className="size-5 animate-spin" /> : 'Xác nhận'}
      </button>
      <button type="button" onClick={onCancel} className="text-xs font-bold text-muted hover:text-flame">
        Huỷ, chọn phương thức khác
      </button>
    </form>
  );
}

function QrStep({ orderCode, total, onCancel, onPaid }: { orderCode: string; total: number; onCancel: () => void; onPaid: (tx: string) => void }) {
  const [src, setSrc] = useState('');
  const [left, setLeft] = useState(600);
  const [checking, setChecking] = useState(false);

  useEffect(() => {
    // Nội dung QR là chuỗi demo, KHÔNG phải payload ngân hàng thật → app ngân hàng không thể quét để chuyển tiền.
    QRCode.toDataURL(`SPACEJUMP-DEMO|${orderCode}|${total}`, { margin: 1, width: 360, color: { dark: '#0F1115', light: '#FFFFFF' } }).then(setSrc);
  }, [orderCode, total]);

  useEffect(() => {
    const t = setInterval(() => setLeft((s) => Math.max(0, s - 1)), 1000);
    return () => clearInterval(t);
  }, []);

  const mm = String(Math.floor(left / 60)).padStart(2, '0');
  const ss = String(left % 60).padStart(2, '0');

  return (
    <div className="space-y-5 text-center">
      <h3 className="font-display text-2xl font-bold uppercase italic">Quét mã để thanh toán</h3>
      <div className="relative mx-auto w-56 rounded-2xl border border-line bg-white p-3 shadow-card">
        {src ? <img src={src} alt="Mã QR demo" className="w-full" /> : <div className="aspect-square animate-pulse rounded bg-court" />}
        <span className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 rounded bg-flame px-2 py-0.5 text-[10px] font-extrabold uppercase text-white">Demo</span>
      </div>
      <dl className="mx-auto max-w-xs space-y-1.5 rounded-xl bg-court p-4 text-left text-sm">
        {[
          ['Ngân hàng', 'DEMO BANK'],
          ['Số tài khoản', '0000 0000 00'],
          ['Số tiền', formatVND(total)],
          ['Nội dung', orderCode],
        ].map(([k, v]) => (
          <div key={k} className="flex justify-between gap-3">
            <dt className="text-muted">{k}</dt>
            <dd className="font-mono font-bold">{v}</dd>
          </div>
        ))}
      </dl>
      <p className="text-xs text-muted">
        Mã hết hạn sau <b className={left < 60 ? 'text-red-600' : 'text-carbon'}>{mm}:{ss}</b>
      </p>
      <button
        disabled={checking || left === 0}
        onClick={async () => {
          setChecking(true);
          const res = await confirmBankTransfer(orderCode);
          if (res.status === 'succeeded') onPaid(res.transactionId);
          setChecking(false);
        }}
        className="btn-primary w-full py-3.5"
      >
        {checking ? (
          <>
            <Loader2 className="size-5 animate-spin" /> Đang chờ ngân hàng xác nhận…
          </>
        ) : (
          'Giả lập: tôi đã chuyển khoản'
        )}
      </button>
      <button onClick={onCancel} disabled={checking} className="text-xs font-bold text-muted hover:text-flame">
        Đổi phương thức thanh toán
      </button>
    </div>
  );
}

function Summary({ items, totals, promoCode }: { items: CartItem[]; totals: Totals; promoCode: string | null }) {
  return (
    <aside className="border-t border-line bg-court p-6 md:border-l md:border-t-0">
      <h3 className="mb-4 font-display text-lg font-bold uppercase">Đơn hàng ({items.reduce((s, i) => s + i.qty, 0)})</h3>
      <ul className="max-h-64 space-y-3 overflow-y-auto pr-1">
        {items.map((i) => (
          <li key={i.key} className="flex justify-between gap-3 text-sm">
            <span className="min-w-0">
              <span className="block truncate font-bold">
                {i.qty} × {i.name}
              </span>
              <span className="block text-xs text-muted">
                {i.variant} · {i.size}
              </span>
            </span>
            <span className="shrink-0 font-bold">{formatVND(i.price * i.qty)}</span>
          </li>
        ))}
      </ul>
      <dl className="mt-5 space-y-1.5 border-t border-line pt-4 text-sm">
        <div className="flex justify-between text-muted">
          <dt>Tạm tính</dt>
          <dd className="font-bold text-carbon">{formatVND(totals.subtotal)}</dd>
        </div>
        <div className="flex justify-between text-muted">
          <dt>Vận chuyển</dt>
          <dd className="font-bold text-carbon">{totals.shipping ? formatVND(totals.shipping) : 'Miễn phí'}</dd>
        </div>
        {totals.discount > 0 && (
          <div className="flex justify-between font-semibold text-flame">
            <dt>Giảm ({promoCode})</dt>
            <dd>−{formatVND(totals.discount)}</dd>
          </div>
        )}
        <div className="flex justify-between border-t border-line pt-2 font-extrabold">
          <dt>Tổng</dt>
          <dd className="font-display text-2xl text-flame">{formatVND(totals.total)}</dd>
        </div>
      </dl>
    </aside>
  );
}

function Success({ order, onClose }: { order: Order; onClose: () => void }) {
  return (
    <div className="mx-auto max-w-md space-y-5 p-6 text-center sm:p-8">
      <span className="mx-auto grid size-16 place-items-center rounded-2xl bg-flame text-white shadow-glow">
        <Check className="size-8" strokeWidth={3} />
      </span>
      <div>
        <p className="eyebrow">Ready for the court</p>
        <h3 className="mt-1 font-display text-3xl font-bold uppercase italic">Đặt hàng thành công!</h3>
        <p className="mt-2 text-sm text-muted">
          Cảm ơn {order.customer.name}. {order.method === 'cod' ? 'Bạn sẽ thanh toán khi nhận hàng.' : 'Thanh toán đã được xác nhận.'}
        </p>
      </div>
      <dl className="space-y-2 rounded-xl border border-line bg-court p-4 text-left text-sm">
        {[
          ['Mã đơn', <span className="font-mono font-extrabold text-flame">#{order.code}</span>],
          ['Người nhận', `${order.customer.name} · ${order.customer.phone}`],
          ['Thanh toán', METHOD_LABEL[order.method]],
          ...(order.transactionId ? [['Mã giao dịch', <span className="font-mono text-xs">{order.transactionId}</span>]] : []),
          ['Tổng cộng', <span className="font-display text-lg font-bold">{formatVND(order.totals.total)}</span>],
        ].map(([k, v]) => (
          <div key={String(k)} className="flex justify-between gap-4">
            <dt className="shrink-0 text-muted">{k}</dt>
            <dd className="text-right font-bold">{v}</dd>
          </div>
        ))}
      </dl>
      <button onClick={onClose} className="btn-dark w-full py-3.5">
        Tiếp tục mua sắm
      </button>
    </div>
  );
}
