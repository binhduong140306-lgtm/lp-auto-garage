import {
  LayoutDashboard, Users, Car, Wrench, Package, ClipboardList,
  Receipt, Sparkles, BarChart3, UserCircle, LogOut,
} from "lucide-react";
import { BRAND } from "../theme/brand";

export const NAV = [
  { key: "dashboard", label: "Dashboard", icon: LayoutDashboard },
  { key: "customers", label: "Khách hàng", icon: Users },
  { key: "vehicles", label: "Xe", icon: Car },
  { key: "services", label: "Dịch vụ", icon: Wrench },
  { key: "parts", label: "Phụ tùng", icon: Package },
  { key: "orders", label: "Phiếu sửa chữa", icon: ClipboardList },
  { key: "invoice", label: "Hóa đơn", icon: Receipt },
  { key: "ai", label: "AI kiểm tra hóa đơn", icon: Sparkles },
  { key: "reports", label: "Thống kê - Báo cáo", icon: BarChart3 },
  { key: "account", label: "Tài khoản", icon: UserCircle },
  { key: "logout", label: "Đăng xuất", icon: LogOut },
];

export default function Sidebar({ theme, page, setPage }) {
  const activeIndex = NAV.findIndex((n) => n.key === page);

  return (
    <div
      style={{ width: 232, background: theme.navBg, borderRight: `1px solid ${theme.navBorder}` }}
      className="flex-shrink-0 flex flex-col py-5"
    >
      <div className="flex items-center gap-3 px-5 mb-7">
        <div
          style={{ background: theme.text, boxShadow: theme.shadow }}
          className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0"
        >
          <span style={{ fontFamily: "'Sora',sans-serif", color: theme.bg }} className="font-bold text-[15px] tracking-tight">
            L&P
          </span>
        </div>
        <div className="leading-tight">
          <div style={{ fontFamily: "'Sora',sans-serif", color: theme.text }} className="font-bold text-[15px] tracking-tight">
            {BRAND.full}
          </div>
          <div style={{ color: theme.textMute }} className="text-[10.5px]">{BRAND.tagline}</div>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto px-3 relative lp-scroll">
        <div className="relative" style={{ height: NAV.length * 44 }}>
          {/* thanh trượt nền - di chuyển mượt giữa các mục */}
          <div
            className="absolute left-0 right-0 rounded-lg"
            style={{
              top: activeIndex * 44,
              height: 40,
              background: theme.activeBg,
              transition: "top 0.32s cubic-bezier(0.22,1,0.36,1)",
            }}
          />
          {NAV.map((item, i) => {
            const Icon = item.icon;
            const active = page === item.key;
            return (
              <button
                key={item.key}
                onClick={() => setPage(item.key)}
                style={{ top: i * 44, height: 40, color: active ? theme.activeText : theme.textDim }}
                className="absolute left-0 right-0 flex items-center gap-2.5 px-3 rounded-lg text-[13px] transition-colors hover:opacity-90"
              >
                <Icon size={16} />
                <span>{item.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      <div className="px-5 pt-4 mt-2 border-t" style={{ borderColor: theme.navBorder }}>
        <div style={{ color: theme.textMute }} className="text-[10px]">© 2024 {BRAND.full}.</div>
      </div>
    </div>
  );
}
