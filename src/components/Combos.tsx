import { useState } from 'react';
import { Check, Gift } from 'lucide-react';
import { COMBOS, type Combo } from '../data/catalog';
import { formatVND } from '../lib/pricing';
import { useStore } from '../store/store';
import { SockArt } from './SockArt';

export function Combos() {
  return (
    <section id="combo" className="relative overflow-hidden bg-carbon py-16 text-white sm:py-24">
      <div className="container-x">
        <div className="mx-auto mb-14 max-w-2xl text-center">
          <span className="inline-block rounded-lg bg-flame px-3 py-1 text-xs font-extrabold uppercase tracking-wider">Team & game-day packs</span>
          <h2 className="h-section mt-3">Combo đội bóng & tiết kiệm</h2>
          <p className="mt-3 text-sm text-slate-300 sm:text-base">Trang bị cho cá nhân hoặc cả đội với giá ưu đãi và quà tặng kèm.</p>
        </div>
        <div className="grid items-stretch gap-7 lg:grid-cols-3">
          {COMBOS.map((c) => (
            <ComboCard key={c.id} combo={c} />
          ))}
        </div>
      </div>
    </section>
  );
}

function ComboCard({ combo }: { combo: Combo }) {
  const { add, setCartOpen } = useStore();
  const [size, setSize] = useState(combo.sizeOptions[0]);
  const saved = combo.compareAt - combo.price;

  return (
    <article className={`relative flex flex-col rounded-2xl p-6 sm:p-7 ${combo.featured ? 'border-2 border-flame bg-carbon-3 shadow-glow' : 'border border-white/10 bg-carbon-2'}`}>
      {combo.featured && (
        <span className="absolute -top-3.5 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full bg-flame px-4 py-1 text-[11px] font-extrabold uppercase tracking-wider">
          ★ Phổ biến nhất · Freeship
        </span>
      )}
      <div className="mb-3 flex items-center justify-between gap-2">
        <span className={`rounded-lg px-3 py-1 text-xs font-extrabold uppercase tracking-wider ${combo.featured ? 'bg-flame/20 text-flame' : 'bg-white/10'}`}>{combo.tag}</span>
        <span className="text-xs font-extrabold uppercase text-volt">Tiết kiệm {formatVND(saved)}</span>
      </div>

      <div className="relative my-3 flex h-32 items-end justify-center" aria-hidden>
        {combo.preview.map((col, i) => (
          <SockArt key={i} color={col} heightCm={i === 1 ? 21 : 18} className={`-mx-3 h-full w-auto drop-shadow-xl ${i === 0 ? '-rotate-12' : i === 2 ? 'rotate-12' : 'z-10 h-[110%]'}`} />
        ))}
      </div>

      <h3 className="font-display text-3xl font-bold uppercase italic">{combo.name}</h3>
      <p className="mt-2 text-sm text-slate-400">{combo.description}</p>

      <ul className="my-5 space-y-2 rounded-xl border border-white/10 bg-carbon p-3.5 text-xs">
        {combo.includes.map((i) => (
          <li key={i} className="flex items-center gap-2 text-slate-200">
            <Check className="size-4 text-flame" /> {i}
          </li>
        ))}
        <li className="flex items-center gap-2 font-semibold text-volt">
          <Gift className="size-4" /> {combo.gift}
        </li>
      </ul>

      <fieldset className="mb-6">
        <legend className="mb-2 text-[11px] font-bold uppercase text-slate-400">{combo.pairs >= 10 ? 'Phân bổ size đội' : 'Chọn size giày'}</legend>
        <div className="grid grid-cols-2 gap-2.5">
          {combo.sizeOptions.map((s) => (
            <button
              key={s}
              type="button"
              aria-pressed={size === s}
              onClick={() => setSize(s)}
              className={`rounded-xl px-3 py-2 text-xs font-bold transition ${size === s ? 'border-2 border-flame bg-flame/15' : 'border border-white/15 bg-carbon text-slate-300 hover:border-white/40'}`}
            >
              {s}
            </button>
          ))}
        </div>
      </fieldset>

      <div className="mt-auto flex items-center justify-between gap-3 border-t border-white/10 pt-4">
        <div>
          <span className="block text-xs text-slate-500 line-through">{formatVND(combo.compareAt)}</span>
          <span className={`font-display text-3xl font-bold ${combo.featured ? 'text-flame' : ''}`}>{formatVND(combo.price)}</span>
        </div>
        <button
          onClick={() => {
            add({
              key: `${combo.id}|${size}`,
              refId: combo.id,
              kind: 'combo',
              name: combo.name,
              variant: combo.tag,
              size,
              price: combo.price,
              color: combo.preview[0],
            });
            setCartOpen(true);
          }}
          className={combo.featured ? 'btn-primary' : 'btn bg-white text-carbon hover:bg-flame hover:text-white'}
        >
          + Thêm combo
        </button>
      </div>
    </article>
  );
}
