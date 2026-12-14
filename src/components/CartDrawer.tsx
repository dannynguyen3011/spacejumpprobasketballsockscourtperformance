import { useState } from 'react';
import { ArrowRight, ShoppingBag, Tag, Trash2, Truck, X } from 'lucide-react';
import { FREE_SHIP_THRESHOLD } from '../data/catalog';
import { findPromo, formatVND, validatePromo } from '../lib/pricing';
import { useStore } from '../store/store';
import { SockArt } from './SockArt';
import { QtyStepper, useDialog } from './ui';

export function CartDrawer() {
  const { cartOpen, setCartOpen, items, count, totals, setQty, remove, promoCode, setPromo, setCheckoutOpen } = useStore();
  const ref = useDialog(cartOpen, () => setCartOpen(false));
  const [code, setCode] = useState('');
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);

  const applyPromo = () => {
    if (!code.trim()) return setMsg({ ok: false, text: 'Vui lòng nhập mã giảm giá.' });
    const promo = findPromo(code);
    const err = validatePromo(promo, totals.subtotal);
    if (err || !promo) return setMsg({ ok: false, text: err ?? 'Mã không hợp lệ.' });
    setPromo(promo.code);
    setCode('');
    setMsg({ ok: true, text: `Đã áp dụng ${promo.code}: ${promo.label}` });
  };

  const pct = Math.min(100, (totals.subtotal / FREE_SHIP_THRESHOLD) * 100);

  return (
    <>
      <div className={`fixed inset-0 z-50 bg-carbon/60 backdrop-blur-sm transition-opacity duration-300 ${cartOpen ? 'opacity-100' : 'pointer-events-none opacity-0'}`} onClick={() => setCartOpen(false)} aria-hidden />
      <aside
        ref={ref}
        role="dialog"
        aria-modal="true"
        aria-label="Giỏ hàng"
        tabIndex={-1}
        inert={!cartOpen}
        className={`fixed right-0 top-0 z-50 flex h-full w-full max-w-md flex-col bg-court shadow-lift transition-transform duration-300 ease-out focus:outline-none ${cartOpen ? 'translate-x-0' : 'translate-x-full'}`}
      >
        <div className="flex items-center justify-between bg-carbon px-6 py-5 text-white">
          <h2 className="flex items-center gap-2.5 font-display text-2xl font-bold uppercase italic">
            Giỏ hàng <span className="rounded-full bg-flame px-2.5 py-0.5 font-sans text-xs not-italic">{count}</span>
          </h2>
          <button onClick={() => setCartOpen(false)} className="rounded-xl p-2 text-slate-300 hover:bg-white/10 hover:text-white" aria-label="Đóng giỏ hàng">
            <X className="size-5" />
          </button>
        </div>

        <div className="border-b border-line bg-white px-6 py-3">
          <p className="mb-1.5 flex items-center gap-2 text-xs font-semibold">
            <Truck className="size-4 text-cobalt" />
            {totals.shipping === 0 && totals.subtotal > 0 ? (
              <span>
                Bạn đã được <b className="text-cobalt">miễn phí vận chuyển</b>!
              </span>
            ) : (
              <span>
                Mua thêm <b className="text-flame">{formatVND(totals.freeShipRemaining)}</b> để được <b className="text-cobalt">freeship</b>
              </span>
            )}
          </p>
          <div className="h-2 overflow-hidden rounded-full bg-line">
            <div className="h-full rounded-full bg-flame transition-all duration-500" style={{ width: `${totals.shipping === 0 && totals.subtotal > 0 ? 100 : pct}%` }} />
          </div>
        </div>

        <div className="flex-1 space-y-3 overflow-y-auto p-5">
          {items.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center py-12 text-center">
              <span className="mb-4 grid size-20 place-items-center rounded-2xl border border-line bg-white text-muted">
                <ShoppingBag className="size-10" />
              </span>
              <h3 className="font-display text-2xl font-bold uppercase">Giỏ hàng đang trống</h3>
              <p className="mt-1 max-w-xs text-sm text-muted">Chọn ngay đôi tất đệm 4mm cho trận đấu tiếp theo.</p>
              <a href="#san-pham" onClick={() => setCartOpen(false)} className="btn-primary mt-6">
                Xem bộ sưu tập
              </a>
            </div>
          ) : (
            items.map((i) => (
              <div key={i.key} className="flex gap-3.5 rounded-xl border border-line bg-white p-3 shadow-card">
                <div className="grid size-20 shrink-0 place-items-center rounded-lg bg-court">
                  <SockArt color={i.color} className="h-[85%] w-auto" />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-start justify-between gap-2">
                    <h4 className="truncate font-display text-sm font-bold uppercase">{i.name}</h4>
                    <button onClick={() => remove(i.key)} className="shrink-0 text-muted transition hover:text-flame" aria-label={`Xoá ${i.name}`}>
                      <Trash2 className="size-4" />
                    </button>
                  </div>
                  <p className="mt-0.5 text-xs text-muted">
                    {i.variant} · {i.size}
                  </p>
                  <div className="mt-2 flex items-center justify-between">
                    <QtyStepper small min={0} value={i.qty} onChange={(v) => setQty(i.key, v)} />
                    <span className="font-display font-bold text-flame">{formatVND(i.price * i.qty)}</span>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {items.length > 0 && (
          <div className="space-y-4 border-t border-line bg-white p-5">
            {promoCode ? (
              <div className="flex items-center justify-between rounded-xl border border-dashed border-cobalt/40 bg-cobalt/5 px-3.5 py-2 text-sm">
                <span className="flex items-center gap-2 font-bold text-cobalt">
                  <Tag className="size-4" /> {promoCode}
                </span>
                <button
                  onClick={() => {
                    setPromo(null);
                    setMsg(null);
                  }}
                  className="text-xs font-bold text-muted hover:text-flame"
                >
                  Gỡ mã
                </button>
              </div>
            ) : (
              <div>
                <form
                  className="flex gap-2"
                  onSubmit={(e) => {
                    e.preventDefault();
                    applyPromo();
                  }}
                >
                  <label htmlFor="promo" className="sr-only">
                    Mã giảm giá
                  </label>
                  <input id="promo" value={code} onChange={(e) => setCode(e.target.value.toUpperCase())} placeholder="SPACEJUMP20 / BALLER10" className="field flex-1 py-2 uppercase" />
                  <button className="btn-dark px-4 py-2 text-xs">Áp dụng</button>
                </form>
              </div>
            )}
            {msg && <p className={`text-xs font-semibold ${msg.ok ? 'text-cobalt' : 'text-red-600'}`}>{msg.text}</p>}

            <dl className="space-y-1.5 border-t border-line pt-3 text-sm">
              <Row label="Tạm tính" value={formatVND(totals.subtotal)} />
              <Row label="Vận chuyển" value={totals.shipping === 0 ? 'Miễn phí' : formatVND(totals.shipping)} />
              {totals.discount > 0 && <Row label={`Giảm giá (${promoCode})`} value={`−${formatVND(totals.discount)}`} accent />}
              <div className="flex justify-between border-t border-line pt-2 text-base font-extrabold">
                <dt>Tổng thanh toán</dt>
                <dd className="font-display text-2xl text-flame">{formatVND(totals.total)}</dd>
              </div>
            </dl>
            <button
              onClick={() => {
                setCartOpen(false);
                setCheckoutOpen(true);
              }}
              className="btn-primary w-full py-4 text-base"
            >
              Tiến hành thanh toán <ArrowRight className="size-5" />
            </button>
          </div>
        )}
      </aside>
    </>
  );
}

function Row({ label, value, accent }: { label: string; value: string; accent?: boolean }) {
  return (
    <div className={`flex justify-between ${accent ? 'font-semibold text-flame' : 'text-muted'}`}>
      <dt>{label}</dt>
      <dd className={accent ? '' : 'font-bold text-carbon'}>{value}</dd>
    </div>
  );
}
