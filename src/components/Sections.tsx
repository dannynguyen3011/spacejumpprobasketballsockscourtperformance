import { ArrowRight, Footprints, ShieldCheck, Wind } from 'lucide-react';
import { PRODUCTS, REVIEWS } from '../data/catalog';
import { SockArt } from './SockArt';
import { Stars } from './ui';

export function Hero() {
  const [a, b, c] = [PRODUCTS[0].colors[2], PRODUCTS[0].colors[0], PRODUCTS[1].colors[2]];
  return (
    <section id="top" className="relative overflow-hidden bg-carbon text-white">
      {/* Vạch sân */}
      <svg className="pointer-events-none absolute inset-0 h-full w-full opacity-[0.07]" aria-hidden>
        <circle cx="85%" cy="50%" r="300" fill="none" stroke="#fff" strokeWidth="2" />
        <circle cx="85%" cy="50%" r="120" fill="none" stroke="#FF4D00" strokeWidth="2" strokeDasharray="8 8" />
        <line x1="85%" y1="0" x2="85%" y2="100%" stroke="#fff" strokeWidth="2" />
      </svg>

      <div className="container-x relative grid items-center gap-12 py-14 sm:py-20 lg:grid-cols-12 lg:py-24">
        <div className="space-y-6 text-center lg:col-span-6 lg:text-left">
          <p className="inline-flex items-center gap-2 rounded-lg border border-white/15 bg-white/5 px-3 py-1.5 text-[11px] font-extrabold uppercase tracking-wider text-volt">
            <span className="size-2 animate-pulse rounded-full bg-flame" /> Engineered for explosive jumps
          </p>
          <h1 className="font-display text-[40px] font-bold uppercase italic leading-[1.02] tracking-tight sm:text-6xl lg:text-[68px]">
            Bật nhảy bứt phá.
            <br />
            <span className="text-flame">Bảo vệ</span> từng pha tiếp đất.
          </h1>
          <p className="mx-auto max-w-xl text-base leading-relaxed text-slate-300 sm:text-lg lg:mx-0">
            Tất bóng rổ với đệm giảm chấn mật độ kép 4mm, đai nén 360° giữ cổ chân và sợi CoolMax® thoáng khí suốt 4 hiệp đấu.
          </p>
          <div className="flex flex-col justify-center gap-3 sm:flex-row lg:justify-start">
            <a href="#san-pham" className="btn-primary whitespace-nowrap px-7 py-4 text-base">
              Chọn tất thi đấu <ArrowRight className="size-5" />
            </a>
            <a href="#combo" className="btn-ghost whitespace-nowrap px-7 py-4 text-base">
              Combo đội — tiết kiệm tới 20%
            </a>
          </div>
          <dl className="mx-auto grid max-w-lg grid-cols-3 gap-4 border-t border-white/10 pt-6 lg:mx-0">
            {[
              ['4.0', 'MM', 'Đệm gót & mũi'],
              ['360°', '', 'Đai nén cổ chân'],
              ['4.9', '★', '4.800+ lượt đánh giá'],
            ].map(([v, u, l]) => (
              <div key={l}>
                <dt className="sr-only">{l}</dt>
                <dd className="font-display text-2xl font-bold sm:text-3xl">
                  {v}
                  <span className="text-lg text-flame">{u}</span>
                </dd>
                <dd className="text-[11px] text-slate-400 sm:text-xs">{l}</dd>
              </div>
            ))}
          </dl>
        </div>

        <div className="relative lg:col-span-6">
          <div className="relative mx-auto aspect-square max-w-[520px] rounded-[2rem] border border-white/10 bg-gradient-to-br from-carbon-3 to-carbon-2 p-6">
            <div className="absolute inset-0 rounded-[2rem] bg-[radial-gradient(circle_at_60%_40%,rgba(255,77,0,0.28),transparent_60%)]" />
            <SockArt color={b} className="absolute left-[4%] top-[14%] w-[38%] -rotate-12 drop-shadow-2xl" />
            <SockArt color={c} heightCm={15} className="absolute right-[4%] top-[18%] w-[36%] rotate-12 drop-shadow-2xl" />
            <SockArt color={a} className="absolute left-1/2 top-[6%] w-[44%] -translate-x-1/2 drop-shadow-2xl" />

            <div className="absolute -left-2 top-6 flex items-center gap-3 rounded-xl bg-white px-3.5 py-2.5 text-carbon shadow-lift sm:-left-5">
              <span className="grid size-9 place-items-center rounded-lg bg-flame font-display text-sm font-bold text-white">360°</span>
              <span className="text-left">
                <span className="block text-[10px] font-extrabold uppercase tracking-wider text-flame">Court tested</span>
                <span className="block text-sm font-extrabold">Ankle lock</span>
              </span>
            </div>

            <div className="absolute inset-x-4 bottom-4 flex items-center justify-between gap-4 rounded-2xl border border-white/10 bg-carbon/90 p-4 backdrop-blur">
              <div>
                <p className="text-[11px] font-bold text-volt">CoolMax® + Ion bạc</p>
                <p className="font-display text-lg font-bold uppercase italic">Pro Crew “Dunk Edition”</p>
              </div>
              <a href="#san-pham" className="btn-primary shrink-0 px-4 py-2.5 text-xs">
                Mua ngay
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

const TECH = [
  {
    icon: Footprints,
    tag: '01 · Impact cushioning',
    title: 'Đệm giảm chấn đa điểm 4mm',
    text: 'Đệm terry mật độ cao đặt đúng vùng gót và ức bàn chân, hấp thụ xung lực khi tiếp đất sau rebound và úp rổ.',
    color: 'bg-flame',
  },
  {
    icon: ShieldCheck,
    tag: '02 · 360° compression',
    title: 'Đai nén cố định cổ chân',
    text: 'Sợi Spandex phân vùng ôm cổ chân và vòm bàn chân, triệt tiêu độ rơ trong giày khi crossover đổi hướng.',
    color: 'bg-cobalt',
  },
  {
    icon: Wind,
    tag: '03 · Aero-mesh vent',
    title: 'Thoáng khí CoolMax® & Ion bạc',
    text: 'Lưới tổ ong trên mu bàn chân thoát nhiệt nhanh, sợi Ion bạc hạn chế vi khuẩn gây mùi suốt trận đấu.',
    color: 'bg-carbon',
  },
];

export function Tech() {
  return (
    <section id="cong-nghe" className="border-b border-line bg-white py-16 sm:py-24">
      <div className="container-x">
        <div className="mb-12 flex flex-col justify-between gap-4 md:flex-row md:items-end">
          <div>
            <p className="eyebrow">Pro-court tech</p>
            <h2 className="h-section mt-1">Cấu tạo bảo vệ bàn chân</h2>
          </div>
          <p className="max-w-md text-sm text-muted sm:text-base">Phát triển cùng các cầu thủ bán chuyên để giải quyết phồng rộp, trượt trong giày và mỏi cổ chân.</p>
        </div>
        <div className="grid gap-6 md:grid-cols-3">
          {TECH.map(({ icon: Icon, ...t }) => (
            <article key={t.tag} className="group rounded-2xl border border-line bg-court p-7 transition hover:-translate-y-1 hover:border-flame/40 hover:shadow-lift">
              <div className="mb-6 flex items-center justify-between">
                <span className={`grid size-12 place-items-center rounded-xl text-white ${t.color}`}>
                  <Icon className="size-6" />
                </span>
                <span className="text-[11px] font-extrabold uppercase tracking-wider text-muted">{t.tag}</span>
              </div>
              <h3 className="font-display text-2xl font-bold uppercase">{t.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-muted">{t.text}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

export function SizeGuide() {
  return (
    <section id="size" className="border-b border-line bg-white py-16 sm:py-20">
      <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto mb-10 max-w-2xl text-center">
          <p className="eyebrow">Fit & dimensions</p>
          <h2 className="mt-1 font-display text-3xl font-bold uppercase italic sm:text-4xl">Bảng size & độ cao cổ tất</h2>
          <p className="mt-2 text-sm text-muted">Đúng size giúp đai nén ôm khớp cổ chân và đệm gót nằm đúng điểm chịu lực.</p>
        </div>
        <div className="grid gap-6 md:grid-cols-2">
          <div className="rounded-2xl border border-line bg-court p-6">
            <h3 className="mb-4 font-display text-xl font-bold uppercase">Quy đổi theo size giày</h3>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-line text-xs uppercase text-muted">
                    <th className="py-2.5 font-extrabold">Size tất</th>
                    <th className="py-2.5 font-extrabold">EU</th>
                    <th className="py-2.5 font-extrabold">US nam</th>
                    <th className="py-2.5 font-extrabold">Dài chân</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-line">
                  <tr>
                    <td className="py-3.5 font-extrabold text-flame">M</td>
                    <td className="py-3.5 font-bold">38 – 41</td>
                    <td className="py-3.5 text-muted">6 – 8.5</td>
                    <td className="py-3.5 text-muted">24 – 26 cm</td>
                  </tr>
                  <tr>
                    <td className="py-3.5 font-extrabold text-cobalt">L</td>
                    <td className="py-3.5 font-bold">42 – 45</td>
                    <td className="py-3.5 text-muted">9 – 11.5</td>
                    <td className="py-3.5 text-muted">26.5 – 29 cm</td>
                  </tr>
                </tbody>
              </table>
            </div>
            <p className="mt-4 text-xs text-muted">Giữa hai size? Chọn M nếu muốn ôm chặt, L nếu muốn thoải mái.</p>
          </div>
          <div className="space-y-3 rounded-2xl border border-line bg-court p-6">
            <h3 className="mb-1 font-display text-xl font-bold uppercase">Độ cao cổ tất</h3>
            {[
              ['Mid-Crew · 15 cm', 'Trên mắt cá ~7cm. Linh hoạt cho Guard, giày low-top.', 'text-cobalt'],
              ['Pro Crew · 21 cm', 'Ôm bắp chân dưới. Bảo vệ tối đa cho Forward/Center, giày mid/high-top.', 'text-flame'],
            ].map(([t, d, c]) => (
              <div key={t} className="flex items-center justify-between gap-3 rounded-xl border border-line bg-white p-4">
                <div>
                  <p className="font-extrabold">{t}</p>
                  <p className="mt-0.5 text-xs text-muted">{d}</p>
                </div>
                <span className={`shrink-0 font-display text-lg font-bold ${c}`}>{t.split('· ')[1].toUpperCase()}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

export function Reviews() {
  return (
    <section id="danh-gia" className="py-16 sm:py-24">
      <div className="container-x">
        <div className="mx-auto mb-12 max-w-2xl text-center">
          <p className="eyebrow">Từ cộng đồng</p>
          <h2 className="h-section mt-1">Ballers nói gì</h2>
          <p className="mt-2 text-xs text-muted">Nội dung đánh giá minh hoạ cho bản demo.</p>
        </div>
        <div className="grid gap-6 md:grid-cols-3">
          {REVIEWS.map((r) => (
            <figure key={r.name} className="flex flex-col rounded-2xl border border-line bg-white p-7 shadow-card">
              <div className="mb-3 flex items-center justify-between">
                <Stars value={5} />
                <span className="rounded bg-court px-2.5 py-0.5 text-[11px] font-bold">{r.product}</span>
              </div>
              <blockquote className="flex-1 text-sm leading-relaxed text-carbon/90">“{r.text}”</blockquote>
              <figcaption className="mt-5 flex items-center gap-3 border-t border-line pt-4">
                <span className="grid size-10 place-items-center rounded-xl bg-carbon font-display font-bold text-flame">{r.initials}</span>
                <span>
                  <span className="block text-sm font-bold">{r.name}</span>
                  <span className="block text-xs text-muted">{r.meta}</span>
                </span>
              </figcaption>
            </figure>
          ))}
        </div>
      </div>
    </section>
  );
}
