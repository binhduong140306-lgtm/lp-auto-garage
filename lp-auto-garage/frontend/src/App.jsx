import { useEffect, useState } from "react";
import { getTheme } from "./theme/brand";
import Sidebar from "./components/Sidebar";
import TopBar from "./components/TopBar";
import GrainOverlay from "./components/GrainOverlay";
import { getToken, clearToken } from "./api/client";
import { login as apiLogin, logout as apiLogout, fetchMe } from "./api/auth";

import LandingPage from "./pages/LandingPage";
import LoginPage from "./pages/LoginPage";
import LogoutPage from "./pages/LogoutPage";
import Dashboard from "./pages/Dashboard";
import CustomersPage from "./pages/CustomersPage";
import VehiclesPage from "./pages/VehiclesPage";
import ServicesPage from "./pages/ServicesPage";
import PartsPage from "./pages/PartsPage";
import OrdersPage from "./pages/OrdersPage";
import InvoicePage from "./pages/InvoicePage";
import AiCheckPage from "./pages/AiCheckPage";
import ReportsPage from "./pages/ReportsPage";
import AccountPage from "./pages/AccountPage";

const CRUMBS = {
  dashboard: { title: "Dashboard tổng quan", path: "Dashboard" },
  customers: { title: "Khách hàng", path: "Dashboard / Khách hàng" },
  vehicles: { title: "Quản lý xe", path: "Dashboard / Quản lý xe" },
  services: { title: "Dịch vụ", path: "Dashboard / Dịch vụ" },
  parts: { title: "Quản lý phụ tùng", path: "Dashboard / Phụ tùng" },
  orders: { title: "Phiếu sửa chữa", path: "Dashboard / Phiếu sửa chữa" },
  invoice: { title: "Hóa đơn", path: "Dashboard / Hóa đơn / Chi tiết" },
  ai: { title: "AI kiểm tra hóa đơn", path: "Dashboard / AI kiểm tra hóa đơn" },
  reports: { title: "Thống kê - Báo cáo", path: "Dashboard / Thống kê" },
  account: { title: "Thông tin tài khoản", path: "Dashboard / Tài khoản" },
};

export default function App() {
  const [isDark, setIsDark] = useState(true);
  const theme = getTheme(isDark);

  // stage: "checking" | "landing" | "login" | "app" | "loggedOut"
  const [stage, setStage] = useState("checking");
  const [page, setPage] = useState("dashboard");
  const [selectedOrderId, setSelectedOrderId] = useState(null);

  // Khi mở app, nếu đã có token lưu từ lần trước -> thử khôi phục phiên đăng nhập
  useEffect(() => {
    const token = getToken();
    if (!token) {
      setStage("landing");
      return;
    }
    fetchMe()
      .then(() => setStage("app"))
      .catch(() => {
        clearToken();
        setStage("landing");
      });
  }, []);

  const handleLogin = async (username, password) => {
    await apiLogin(username, password);
    setStage("app");
    setPage("dashboard");
  };

  const handleLogout = () => {
    apiLogout();
    setStage("loggedOut");
    setPage("dashboard");
    setSelectedOrderId(null);
  };

  // navigate(page, orderId?) - dùng khi cần mang theo orderId sang trang Hóa đơn / AI kiểm tra
  const navigate = (nextPage, orderId = null) => {
    if (nextPage === "logout") {
      handleLogout();
      return;
    }
    if (orderId != null) setSelectedOrderId(orderId);
    setPage(nextPage);
  };

  const openInvoice = (orderId) => navigate("invoice", orderId);

  if (stage === "checking") {
    return (
      <div className="w-full flex items-center justify-center" style={{ background: theme.bg, minHeight: "100vh", height: "100vh" }}>
        <div style={{ color: theme.textMute }} className="text-xs">Đang tải...</div>
      </div>
    );
  }

  if (stage === "landing") {
    return <LandingPage theme={theme} onLogin={() => setStage("login")} onSignup={() => setStage("login")} />;
  }

  if (stage === "login") {
    return <LoginPage theme={theme} onBack={() => setStage("landing")} onLogin={handleLogin} />;
  }

  if (stage === "loggedOut") {
    return <LogoutPage theme={theme} onLogout={() => setStage("login")} />;
  }

  let content;
  if (page === "dashboard") content = <Dashboard theme={theme} onOpenInvoice={openInvoice} />;
  else if (page === "customers") content = <CustomersPage theme={theme} />;
  else if (page === "vehicles") content = <VehiclesPage theme={theme} />;
  else if (page === "services") content = <ServicesPage theme={theme} />;
  else if (page === "parts") content = <PartsPage theme={theme} />;
  else if (page === "orders") content = <OrdersPage theme={theme} onOpenInvoice={openInvoice} />;
  else if (page === "invoice") {
    content = selectedOrderId
      ? <InvoicePage theme={theme} orderId={selectedOrderId} setPage={navigate} />
      : <EmptySelection theme={theme} message="Hãy chọn 1 phiếu sửa chữa trước." onBack={() => setPage("orders")} />;
  } else if (page === "ai") {
    content = selectedOrderId
      ? <AiCheckPage theme={theme} orderId={selectedOrderId} />
      : <EmptySelection theme={theme} message="Hãy chọn 1 phiếu sửa chữa trước." onBack={() => setPage("orders")} />;
  } else if (page === "reports") content = <ReportsPage theme={theme} />;
  else if (page === "account") content = <AccountPage theme={theme} />;
  else content = <Dashboard theme={theme} onOpenInvoice={openInvoice} />;

  return (
    <div
      className="w-full flex relative"
      style={{ background: theme.bg, fontFamily: "'Manrope',sans-serif", minHeight: "100vh", height: "100vh" }}
    >
      <GrainOverlay opacity={isDark ? 0.03 : 0.015} />
      <Sidebar theme={theme} page={page} setPage={navigate} />
      <div
        className="flex-1 overflow-y-auto relative z-10 lp-scroll"
        style={{ "--scroll-thumb": theme.scrollThumb, "--scroll-track": theme.navBg }}
      >
        <TopBar theme={theme} crumb={CRUMBS[page] || { title: "", path: "" }} isDark={isDark} onToggleTheme={() => setIsDark((d) => !d)} />
        <div key={page} className="lp-page-enter">{content}</div>
      </div>
    </div>
  );
}

function EmptySelection({ theme, message, onBack }) {
  return (
    <div className="p-6">
      <div style={{ color: theme.textMute }} className="text-xs mb-3">{message}</div>
      <button onClick={onBack} style={{ color: theme.text }} className="text-xs underline">
        Quay lại danh sách phiếu sửa chữa
      </button>
    </div>
  );
}
