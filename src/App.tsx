import { HashRouter, Route, Routes } from 'react-router-dom';
import { Layout } from './components/Layout';
import { AddressPage } from './pages/AddressPage';
import { BagPage } from './pages/BagPage';
import { NotFoundPage } from './pages/NotFoundPage';
import { ConfirmationPage, OrdersPage } from './pages/OrderPages';
import { PaymentPage } from './pages/PaymentPage';
import { ProductPage } from './pages/ProductPage';
import { ReviewPage } from './pages/ReviewPage';
import { ShopPage } from './pages/ShopPage';
import { WishlistPage } from './pages/WishlistPage';
import { StoreProvider } from './state/store';
import { ToastProvider } from './state/toast';

// Hash routing keeps deep links working on GitHub Pages, which has no SPA fallback.
export function App() {
  return (
    <StoreProvider>
      <ToastProvider>
        <HashRouter>
          <Routes>
            <Route element={<Layout />}>
              <Route index element={<ShopPage />} />
              <Route path="product/:id" element={<ProductPage />} />
              <Route path="bag" element={<BagPage />} />
              <Route path="wishlist" element={<WishlistPage />} />
              <Route path="checkout/address" element={<AddressPage />} />
              <Route path="checkout/payment" element={<PaymentPage />} />
              <Route path="checkout/review" element={<ReviewPage />} />
              <Route path="order/:id" element={<ConfirmationPage />} />
              <Route path="orders" element={<OrdersPage />} />
              <Route path="*" element={<NotFoundPage />} />
            </Route>
          </Routes>
        </HashRouter>
      </ToastProvider>
    </StoreProvider>
  );
}
