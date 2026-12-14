import { useMemo, useState } from 'react';
import { Eye, Plus } from 'lucide-react';
import { CATEGORY_LABEL, PRODUCTS, SIZE_LABEL, type Category, type Product, type Size } from '../data/catalog';
import { formatVND } from '../lib/pricing';
import { useStore } from '../store/store';
import { SockArt } from './SockArt';
import { Modal, QtyStepper, Stars } from './ui';

type Filter = 'all' | Category;
type Sort = 'featured' | 'price-asc' | 'price-desc' | 'rating';

interface Selection {
  color: number;
  size: Size;
}

const FILTERS: { id: Filter; label: string }[] = [
  { id: 'all', label: 'Tất cả' },
  { id: 'crew', label: CATEGORY_LABEL.crew },
  { id: 'mid-crew', label: CATEGORY_LABEL['mid-crew'] },
  { id: 'compression', label: CATEGORY_LABEL.compression },
];

function useSelections() {
  const [sel, setSel] = useState<Record<string, Selection>>(() => Object.fromEntries(PRODUCTS.map((p) => [p.id, { color: 0, size: 'M' as Size }])));
  const update = (id: string, patch: Partial<Selection>) => setSel((s) => ({ ...s, [id]: { ...s[id], ...patch } }));
  return [sel, update] as const;
}

function toCartItem(p: Product, s: Selection) {
  const color = p.colors[s.color];
  return {
    key: `${p.id}|${color.name}|${s.size}`,
    refId: p.id,
    kind: 'product' as const,
    name: `${p.name} “${p.edition}”`,
    variant: color.name,
    size: SIZE_LABEL[s.size],
    price: p.price,
    color,
  };
}

export function Catalog() {
  const { add, quickView, setQuickView } = useStore();
  const [filter, setFilter] = useState<Filter>('all');
  const [sort, setSort] = useState<Sort>('featured');
  const [sel, update] = useSelections();

  const list = useMemo(() => {
    const l = filter === 'all' ? [...PRODUCTS] : PRODUCTS.filter((p) => p.category === filter);
    if (sort === 'price-asc') l.sort((a, b) => a.price - b.price);
    if (sort === 'price-desc') l.sort((a, b) => b.price - a.price);
    if (sort === 'rating') l.sort((a, b) => b.rating - a.rating);
    return l;
  }, [filter, sort]);

  const qvProduct = PRODUCTS.find((p) => p.id === quickView);

  return (
    <section id="san-pham" className="py-16 sm:py-24">
      <div className="container-x">
        <div className="mb-8 flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <div>
            <p className="eyebrow">Pro court lineup</p>
            <h2 className="h-section mt-1">Bộ sưu tập tất bóng rổ</h2>
            <p className="mt-1.5 text-sm text-muted">Chọn phối màu, chọn size theo giày rồi thêm vào giỏ.</p>
          </div>
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
            <div role="tablist" aria-label="Lọc theo dòng" className="flex flex-wrap gap-2">
              {FILTERS.map((f) => {
                const n = f.id === 'all' ? PRODUCTS.length : PRODUCTS.filter((p) => p.category === f.id).length;
                const active = filter === f.id;
                return (
                  <button
                    key={f.id}
                    role="tab"
                    aria-selected={active}
                    onClick={() => setFilter(f.id)}
                    className={`rounded-xl px-3.5 py-2 text-xs font-extrabold uppercase tracking-wide transition sm:text-[13px] ${
                      active ? 'bg-carbon text-white' : 'border border-line bg-white hover:border-carbon'
                    }`}
                  >
                    {f.label} <span className={active ? 'text-flame' : 'text-muted'}>{n}</span>
                  </button>
                );
              })}
            </div>
            <label className="sr-only" htmlFor="sort">
              Sắp xếp
            </label>
            <select id="sort" value={sort} onChange={(e) => setSort(e.target.value as Sort)} className="field w-auto bg-white py-2 text-xs font-bold">
              <option value="featured">Nổi bật</option>
              <option value="rating">Đánh giá cao</option>
              <option value="price-asc">Giá tăng dần</option>
              <option value="price-desc">Giá giảm dần</option>
            </select>
          </div>
        </div>

        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {list.map((p) => (
            <ProductCard key={p.id} product={p} sel={sel[p.id]} onChange={(patch) => update(p.id, patch)} onAdd={() => add(toCartItem(p, sel[p.id]))} onOpen={() => setQuickView(p.id)} />
          ))}
        </div>
      </div>

      {qvProduct && (
        <QuickView
          product={qvProduct}
          sel={sel[qvProduct.id]}
          onChange={(patch) => update(qvProduct.id, patch)}
          onClose={() => setQuickView(null)}
          onAdd={(qty) => {
            add(toCartItem(qvProduct, sel[qvProduct.id]), qty);
            setQuickView(null);
          }}
        />
      )}
    </section>
  );
}

function Swatches({ product, value, onChange, large = false }: { product: Product; value: number; onChange: (i: number) => void; large?: boolean }) {
  return (
    <div className="flex flex-wrap items-center gap-2" role="radiogroup" aria-label="Phối màu">
      {product.colors.map((c, i) =>
        large ? (
          <button
            key={c.name}
            role="radio"
            aria-checked={i === value}
            onClick={() => onChange(i)}
            className={`flex items-center gap-2 rounded-lg border px-3 py-1.5 text-xs font-bold transition ${i === value ? 'border-flame bg-flame/10 text-flame' : 'border-line bg-court hover:border-carbon'}`}
          >
            <span className="size-3.5 rounded-full border border-black/15" style={{ background: `linear-gradient(135deg, ${c.base} 60%, ${c.accent} 60%)` }} />
            {c.name}
          </button>
        ) : (
          <button
            key={c.name}
            role="radio"
            aria-checked={i === value}
            aria-label={c.name}
            title={c.name}
            onClick={() => onChange(i)}
            className={`size-6 rounded-full border-2 transition ${i === value ? 'scale-110 border-flame ring-2 ring-flame/30' : 'border-white ring-1 ring-line hover:scale-110'}`}
            style={{ background: `linear-gradient(135deg, ${c.base} 60%, ${c.accent} 60%)` }}
          />
        ),
      )}
    </div>
  );
}

function SizeToggle({ value, onChange, block = false }: { value: Size; onChange: (s: Size) => void; block?: boolean }) {
  return (
    <div className={`${block ? 'grid grid-cols-2' : 'inline-flex'} gap-1 rounded-lg border border-line bg-court p-1`} role="radiogroup" aria-label="Size">
      {(['M', 'L'] as Size[]).map((s) => (
        <button
          key={s}
          role="radio"
          aria-checked={value === s}
          onClick={() => onChange(s)}
          className={`rounded-md px-2.5 py-1.5 text-[11px] font-extrabold transition ${value === s ? 'bg-carbon text-white' : 'hover:text-flame'}`}
        >
          {s === 'M' ? 'M (38-41)' : 'L (42-45)'}
        </button>
      ))}
    </div>
  );
}

function ProductVisual({ product, sel, className = '' }: { product: Product; sel: Selection; className?: string }) {
  const color = product.colors[sel.color];
  return (
    <div className={`relative grid place-items-center overflow-hidden bg-gradient-to-br from-court to-line/60 ${className}`}>
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_45%,white,transparent_65%)]" />
      <SockArt key={color.name} color={color} heightCm={product.heightCm} grip={product.id === 'grip-sole-breaker'} className="relative h-[82%] w-auto animate-fade-in drop-shadow-xl transition duration-500 group-hover:-rotate-3 group-hover:scale-105" />
    </div>
  );
}

function ProductCard({ product, sel, onChange, onAdd, onOpen }: { product: Product; sel: Selection; onChange: (p: Partial<Selection>) => void; onAdd: () => void; onOpen: () => void }) {
  const color = product.colors[sel.color];
  return (
    <article className="group flex flex-col overflow-hidden rounded-2xl border border-line bg-white shadow-card transition duration-300 hover:-translate-y-1 hover:shadow-lift">
      <button onClick={onOpen} className="relative block text-left" aria-label={`Xem nhanh ${product.name}`}>
        <ProductVisual product={product} sel={sel} className="aspect-[4/4.2]" />
        <span className="absolute left-3.5 top-3.5 rounded-lg bg-carbon px-2.5 py-1 text-[11px] font-extrabold uppercase tracking-wider text-volt">{product.badge}</span>
        {product.compareAt && (
          <span className="absolute right-3.5 top-3.5 rounded-lg bg-flame px-2.5 py-1 text-[11px] font-extrabold text-white">
            −{Math.round((1 - product.price / product.compareAt) * 100)}%
          </span>
        )}
        <span className="absolute bottom-3 right-3 flex items-center gap-1.5 rounded-lg bg-white/90 px-3 py-1.5 text-xs font-extrabold uppercase shadow-card backdrop-blur transition sm:opacity-0 sm:group-hover:opacity-100">
          <Eye className="size-4" /> Xem nhanh
        </span>
      </button>

      <div className="flex flex-1 flex-col p-5">
        <div className="flex items-center justify-between text-[11px] font-extrabold uppercase tracking-wider">
          <span className="text-flame">{CATEGORY_LABEL[product.category]}</span>
          <span className="flex items-center gap-1.5 text-muted">
            <Stars value={product.rating} /> {product.rating}
          </span>
        </div>
        <div className="mt-1.5 flex items-start justify-between gap-3">
          <h3 className="font-display text-xl font-bold uppercase leading-snug">
            {product.name} <span className="block text-base text-muted">“{product.edition}”</span>
          </h3>
          <div className="shrink-0 text-right">
            <p className="font-display text-xl font-bold">{formatVND(product.price)}</p>
            {product.compareAt && <p className="text-xs text-muted line-through">{formatVND(product.compareAt)}</p>}
          </div>
        </div>
        <p className="mt-2 line-clamp-2 text-xs leading-relaxed text-muted">{product.description}</p>

        <div className="mt-auto flex items-end justify-between gap-3 border-t border-line pt-4 mt-4">
          <div>
            <span className="mb-1.5 block text-[10px] font-extrabold uppercase text-muted">Màu: {color.name}</span>
            <Swatches product={product} value={sel.color} onChange={(i) => onChange({ color: i })} />
          </div>
          <SizeToggle value={sel.size} onChange={(s) => onChange({ size: s })} />
        </div>
        <button onClick={onAdd} className="btn-dark mt-4 w-full">
          <Plus className="size-4" /> Thêm vào giỏ
        </button>
      </div>
    </article>
  );
}

function QuickView({
  product,
  sel,
  onChange,
  onClose,
  onAdd,
}: {
  product: Product;
  sel: Selection;
  onChange: (p: Partial<Selection>) => void;
  onClose: () => void;
  onAdd: (qty: number) => void;
}) {
  const [qty, setQty] = useState(1);
  return (
    <Modal open onClose={onClose} label={product.name}>
      <div className="grid max-h-[92vh] overflow-y-auto md:grid-cols-2">
        <ProductVisual product={product} sel={sel} className="aspect-square md:aspect-auto md:min-h-[520px]" />
        <div className="flex flex-col gap-5 p-6 sm:p-8">
          <div>
            <p className="eyebrow">{CATEGORY_LABEL[product.category]}</p>
            <h3 className="mt-1 font-display text-3xl font-bold uppercase italic">
              {product.name} “{product.edition}”
            </h3>
            <div className="mt-2 flex items-center gap-3">
              <span className="font-display text-2xl font-bold text-flame">{formatVND(product.price)}</span>
              <span className="flex items-center gap-1.5 text-xs text-muted">
                <Stars value={product.rating} /> {product.rating} · {product.reviews.toLocaleString('vi-VN')} đánh giá
              </span>
            </div>
          </div>
          <p className="text-sm leading-relaxed text-muted">{product.description}</p>
          <dl className="space-y-2 rounded-xl border border-line bg-court p-4 text-xs">
            {[
              ['Cấu trúc đệm', product.cushion],
              ['Độ cao cổ', product.height],
              ['Chất liệu', product.material],
            ].map(([k, v]) => (
              <div key={k} className="flex justify-between gap-4">
                <dt className="shrink-0 font-semibold text-muted">{k}</dt>
                <dd className="text-right font-bold">{v}</dd>
              </div>
            ))}
          </dl>
          <div>
            <span className="label">Phối màu</span>
            <Swatches product={product} value={sel.color} onChange={(i) => onChange({ color: i })} large />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <span className="label">Size giày</span>
              <SizeToggle value={sel.size} onChange={(s) => onChange({ size: s })} block />
            </div>
            <div>
              <span className="label">Số lượng</span>
              <QtyStepper value={qty} onChange={(v) => setQty(Math.max(1, Math.min(99, v)))} />
            </div>
          </div>
          <button onClick={() => onAdd(qty)} className="btn-primary mt-auto w-full py-4 text-base">
            Thêm vào giỏ · {formatVND(product.price * qty)}
          </button>
        </div>
      </div>
    </Modal>
  );
}
