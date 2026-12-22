import { useCallback, useEffect, useState, type ReactNode } from "react";
import { Navigate, Route, Routes } from "react-router-dom";
import { login } from "./api/auth";
import { getTg } from "./telegram/webapp";
import { useBackButton } from "./telegram/BackButton";
import { useSession } from "./store/session";
import { texts } from "./texts";
import { Spinner } from "./components/Spinner";
import { ErrorState } from "./components/ErrorState";
import { BottomNav } from "./components/BottomNav";
import { ToastHost } from "./components/Toast";
import BlockedPage from "./pages/system/BlockedPage";
import OpenInTelegramPage from "./pages/system/OpenInTelegramPage";
import CatalogPage from "./pages/shop/CatalogPage";
import ProductPage from "./pages/shop/ProductPage";
import CartPage from "./pages/shop/CartPage";
import CheckoutPage from "./pages/shop/CheckoutPage";
import OrdersPage from "./pages/shop/OrdersPage";
import OrderPage from "./pages/shop/OrderPage";
import AccountPage from "./pages/shop/AccountPage";
import AdminHomePage from "./pages/admin/AdminHomePage";
import AdminProductsPage from "./pages/admin/AdminProductsPage";
import ProductFormPage from "./pages/admin/ProductFormPage";
import AdminOrdersPage from "./pages/admin/AdminOrdersPage";
import AdminOrderPage from "./pages/admin/AdminOrderPage";
import AdminSettingsPage from "./pages/admin/AdminSettingsPage";
import AdminUsersPage from "./pages/admin/AdminUsersPage";

function AuthGate({ children }: { children: ReactNode }) {
  const user = useSession((s) => s.user);
  const blocked = useSession((s) => s.blocked);
  const loggedOut = useSession((s) => s.loggedOut);
  const [failed, setFailed] = useState(false);
  const [busy, setBusy] = useState(true);

  const run = useCallback(() => {
    setFailed(false);
    setBusy(true);
    login(getTg()?.initData ?? "")
      .then((r) => useSession.getState().set(r.access_token, r.user))
      .catch((e: { code?: string }) => {
        if (e.code === "user_blocked") useSession.getState().setBlocked(); else setFailed(true);
      })
      .finally(() => setBusy(false));
  }, []);

  useEffect(run, [run]);

  if (blocked) return <BlockedPage />;
  if (loggedOut) return <OpenInTelegramPage />;
  if (busy) return <Spinner />;
  if (failed || !user) return <ErrorState text={texts.auth.error} onRetry={run} />;
  return <>{children}</>;
}

export default function App() {
  useBackButton();
  const isAdmin = useSession((s) => s.user?.role === "admin");
  return (
    <AuthGate>
      <div className="min-h-screen pb-24">
        {isAdmin ? (
          // Admin faqat o'z panelini ko'radi: mijoz sahifalari yo'q.
          <Routes>
            <Route path="/admin" element={<AdminHomePage />} />
            <Route path="/admin/products" element={<AdminProductsPage />} />
            <Route path="/admin/products/new" element={<ProductFormPage />} />
            <Route path="/admin/products/:id" element={<ProductFormPage />} />
            <Route path="/admin/orders" element={<AdminOrdersPage />} />
            <Route path="/admin/orders/:id" element={<AdminOrderPage />} />
            <Route path="/admin/settings" element={<AdminSettingsPage />} />
            <Route path="/admin/users" element={<AdminUsersPage />} />
            <Route path="*" element={<Navigate to="/admin" replace />} />
          </Routes>
        ) : (
          <Routes>
            <Route path="/" element={<CatalogPage />} />
            <Route path="/product/:id" element={<ProductPage />} />
            <Route path="/cart" element={<CartPage />} />
            <Route path="/checkout" element={<CheckoutPage />} />
            <Route path="/orders" element={<OrdersPage />} />
            <Route path="/orders/:id" element={<OrderPage />} />
            <Route path="/account" element={<AccountPage />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        )}
      </div>
      <BottomNav />
      <ToastHost />
    </AuthGate>
  );
}
