import { useEffect, useState } from 'react';
import { CheckCircle2, Menu, ShoppingBag, X } from 'lucide-react';
import { useStore } from '../store/store';
import { Logo } from './ui';
import { formatVND } from '../lib/pricing';
import { FREE_SHIP_THRESHOLD } from '../data/catalog';

const NAV = [
  { href: '#cong-nghe', label: 'Công nghệ' },
  { href: '#san-pham', label: 'Sản phẩm' },
  { href: '#combo', label: 'Combo đội', hot: true },
  { href: '#size', label: 'Bảng size' },
  { href: '#danh-gia', label: 'Đánh giá' },
];

export function AnnouncementBar() {
  return (
    <div className="bg-carbon text-white">
      <div className="container-x flex flex-wrap items-center justify-center gap-x-3 gap-y-1 py-2 text-center text-xs font-medium sm:text-sm">
        <span>
          <b className="text-volt">Freeship toàn quốc</b> cho đơn từ {formatVND(FREE_SHIP_THRESHOLD)}
        </span>
        <span className="hidden text-white/30 sm:inline">•</span>
        <span>
          Mã <code className="rounded bg-flame px-1.5 py-0.5 font-mono font-bold">SPACEJUMP20</code> giảm 20K ·{' '}
          <code className="rounded bg-white/15 px-1.5 py-0.5 font-mono font-bold text-volt">BALLER10</code> giảm 10%
        </span>
      </div>
    </div>
  );
}

export function Header() {
  const { count, setCartOpen, bump } = useStore();
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [anim, setAnim] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    if (!bump) return;
    setAnim(true);
    const t = setTimeout(() => setAnim(false), 450);
    return () => clearTimeout(t);
  }, [bump]);

  return (
    <header className={`sticky top-0 z-40 border-b bg-white/90 backdrop-blur-md transition-shadow ${scrolled ? 'border-line shadow-card' : 'border-transparent'}`}>
      <div className="container-x flex h-16 items-center justify-between gap-4 sm:h-[72px]">
        <button className="-ml-2 rounded-xl p-2 md:hidden" aria-label={open ? 'Đóng menu' : 'Mở menu'} aria-expanded={open} onClick={() => setOpen((v) => !v)}>
          {open ? <X className="size-6" /> : <Menu className="size-6" />}
        </button>

        <Logo />

        <nav className="hidden items-center gap-7 text-sm font-bold text-carbon/80 md:flex" aria-label="Điều hướng chính">
          {NAV.map((n) => (
            <a key={n.href} href={n.href} className="flex items-center gap-1.5 py-2 transition hover:text-flame">
              {n.label}
              {n.hot && <span className="rounded bg-flame px-1.5 py-0.5 text-[10px] font-extrabold uppercase text-white">Hot</span>}
            </a>
          ))}
        </nav>

        <button
          onClick={() => setCartOpen(true)}
          className={`relative flex items-center gap-2 rounded-xl bg-carbon px-3.5 py-2.5 text-white transition hover:bg-carbon-3 ${anim ? 'animate-pop' : ''}`}
          aria-label={`Giỏ hàng, ${count} sản phẩm`}
        >
          <ShoppingBag className="size-5 text-flame" />
          <span className="hidden text-sm font-bold sm:inline">Giỏ hàng</span>
          <span className="grid min-w-5 place-items-center rounded-full bg-flame px-1 text-xs font-extrabold tabular-nums">{count}</span>
        </button>
      </div>

      {open && (
        <nav className="border-t border-line bg-white px-4 pb-4 pt-2 md:hidden animate-fade-in" aria-label="Điều hướng di động">
          {NAV.map((n) => (
            <a key={n.href} href={n.href} onClick={() => setOpen(false)} className="block rounded-xl px-3 py-2.5 text-sm font-bold hover:bg-court">
              {n.label}
            </a>
          ))}
        </nav>
      )}
    </header>
  );
}

export function Footer() {
  return (
    <footer className="bg-carbon pt-16 text-slate-400">
      <div className="container-x grid gap-10 border-b border-white/10 pb-12 md:grid-cols-2 lg:grid-cols-4">
        <div className="space-y-4">
          <Logo dark />
          <p className="text-sm leading-relaxed">Tất thể thao chuyên dụng cho bóng rổ — giảm chấn, khoá cổ chân và chống trượt trên mọi mặt sân.</p>
          <p className="text-xs">
            Liên hệ: <span className="text-white">hello@spacejump.example</span>
          </p>
        </div>
        <FooterCol title="Sản phẩm" links={[['#san-pham', 'Tất cổ cao (Crew)'], ['#san-pham', 'Tất cổ trung (Mid-Crew)'], ['#san-pham', 'Tất ép cơ'], ['#combo', 'Combo đội & CLB']]} />
        <FooterCol title="Hỗ trợ" links={[['#size', 'Bảng quy đổi size'], ['#cong-nghe', 'Công nghệ CoolMax® & Ion bạc'], ['#size', 'Đổi trả 30 ngày'], ['#combo', 'Tài trợ giải đấu']]} />
        <Newsletter />
      </div>
      <div className="container-x flex flex-col items-center justify-between gap-3 py-8 text-xs text-slate-500 sm:flex-row">
        <p>© {new Date().getFullYear()} SPACE JUMP — dự án demo, không phải cửa hàng thật.</p>
        <p>Built for the court · Engineered for every jump.</p>
      </div>
    </footer>
  );
}

function FooterCol({ title, links }: { title: string; links: [string, string][] }) {
  return (
    <div>
      <h3 className="mb-4 font-display text-sm font-bold uppercase tracking-wider text-white">{title}</h3>
      <ul className="space-y-2.5 text-sm">
        {links.map(([href, label]) => (
          <li key={label}>
            <a href={href} className="transition hover:text-flame">
              {label}
            </a>
          </li>
        ))}
      </ul>
    </div>
  );
}

function Newsletter() {
  const { toast } = useStore();
  const [email, setEmail] = useState('');
  return (
    <div>
      <h3 className="mb-4 font-display text-sm font-bold uppercase tracking-wider text-white">Nhận mã giảm 20K</h3>
      <p className="mb-4 text-sm">Đăng ký nhận tin phiên bản giới hạn và mã <span className="font-mono font-bold text-volt">SPACEJUMP20</span>.</p>
      <form
        className="flex gap-2"
        onSubmit={(e) => {
          e.preventDefault();
          toast('Đăng ký thành công! Dùng mã SPACEJUMP20 khi thanh toán.');
          setEmail('');
        }}
      >
        <label htmlFor="nl-email" className="sr-only">
          Email
        </label>
        <input
          id="nl-email"
          type="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="Email của bạn"
          className="w-full rounded-xl border border-white/15 bg-white/10 px-3.5 py-2.5 text-sm text-white placeholder:text-slate-500 focus:border-flame focus:outline-none"
        />
        <button className="btn-primary shrink-0 px-4 py-2.5 text-xs">Nhận mã</button>
      </form>
    </div>
  );
}

export function Toasts() {
  const { toasts } = useStore();
  return (
    <div className="pointer-events-none fixed bottom-4 left-4 right-4 z-[60] flex flex-col items-center gap-2 sm:left-auto sm:items-end" aria-live="polite" role="status">
      {toasts.map((t) => (
        <div key={t.id} className="flex items-center gap-2.5 rounded-xl border border-white/10 bg-carbon px-4 py-3 text-sm font-bold text-white shadow-lift animate-slide-up">
          <CheckCircle2 className="size-5 shrink-0 text-flame" />
          {t.message}
        </div>
      ))}
    </div>
  );
}
