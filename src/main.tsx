import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { HashRouter } from "react-router-dom";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import "./index.css";
import App from "./App";
import { applyBrandTheme } from "./telegram/webapp";
import SuperAdminApp from "./pages/superadmin/SuperAdminApp";
import OpenInTelegramPage from "./pages/system/OpenInTelegramPage";

const root = createRoot(document.getElementById("root") as HTMLElement);
const tg = window.Telegram?.WebApp;
applyBrandTheme();

const client = new QueryClient({
  defaultOptions: { queries: { retry: 1, refetchOnWindowFocus: false, staleTime: 15_000 } },
});

if (window.location.hash.startsWith("#/superadmin")) {
  // Super admin brauzerda ham ishlaydi (Telegram shart emas): email + parol bilan kiradi.
  root.render(
    <StrictMode>
      <QueryClientProvider client={client}><SuperAdminApp /></QueryClientProvider>
    </StrictMode>,
  );
} else if ((!tg || !tg.initData) && !import.meta.env.DEV) {
  root.render(<OpenInTelegramPage />);
} else {
  try { tg?.ready(); tg?.expand(); } catch { /* ignore */ }

  // Telegram parametrlarini hash'dan tozalash (HashRouter'dan OLDIN)
  const raw = window.location.hash.slice(1);
  const path = raw.startsWith("/") ? raw.split(/[?&]/)[0] : "/";
  window.history.replaceState(null, "", `${window.location.pathname}#${path}`);

  root.render(
    <StrictMode>
      <QueryClientProvider client={client}>
        <HashRouter>
          <App />
        </HashRouter>
      </QueryClientProvider>
    </StrictMode>,
  );
}
