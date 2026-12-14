import { CartDrawer } from './components/CartDrawer';
import { Catalog } from './components/Catalog';
import { Checkout } from './components/Checkout';
import { Combos } from './components/Combos';
import { AnnouncementBar, Footer, Header, Toasts } from './components/Layout';
import { Hero, Reviews, SizeGuide, Tech } from './components/Sections';
import { StoreProvider } from './store/store';

export default function App() {
  return (
    <StoreProvider>
      <a href="#san-pham" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:rounded-lg focus:bg-flame focus:px-4 focus:py-2 focus:text-white">
        Bỏ qua tới sản phẩm
      </a>
      <AnnouncementBar />
      <Header />
      <main>
        <Hero />
        <Tech />
        <Catalog />
        <Combos />
        <SizeGuide />
        <Reviews />
      </main>
      <Footer />
      <CartDrawer />
      <Checkout />
      <Toasts />
    </StoreProvider>
  );
}
