import { ChevronDown } from "lucide-react";
import { BRAND, SPLINE_HERO, SPLINE_SHOWCASE } from "../theme/brand";
import Btn from "../components/Btn";

const NAV_LINKS = ["Trang chủ", "Về chúng tôi", "Dịch vụ", "Bảng giá"];

export default function LandingPage({ theme, onLogin, onSignup }) {
  return (
    <div className="w-full overflow-y-auto lp-scroll" style={{ background: theme.bg, minHeight: "100vh", height: "100vh", fontFamily: "'Manrope',sans-serif" }}>
      {/* NAVBAR */}
      <div className="flex items-center justify-between px-10 py-5 sticky top-0 z-20" style={{ background: theme.bg, borderBottom: `1px solid ${theme.navBorder}` }}>
        <div style={{ fontFamily: "'Sora',sans-serif", color: theme.text }} className="font-extrabold text-xl tracking-tight">
          {BRAND.name}
        </div>
        <div className="hidden md:flex items-center gap-8">
          {NAV_LINKS.map((l) => (
            <span key={l} style={{ color: theme.textDim }} className="text-sm font-medium hover:opacity-70 cursor-pointer flex items-center gap-1">
              {l}
            </span>
          ))}
        </div>
        <div className="flex items-center gap-3">
          <Btn theme={theme} variant="secondary" onClick={onLogin}>Đăng nhập</Btn>
          <Btn theme={theme} variant="primary" onClick={onSignup}>Đăng ký</Btn>
        </div>
      </div>

      {/* HERO - nền là Spline 3D thứ nhất */}
      <div className="relative overflow-hidden" style={{ minHeight: 620 }}>
        {/* Khối bọc overflow:hidden + iframe cao hơn khung (không dịch lên) để phần
            thừa phía DƯỚI - nơi watermark "Built with Spline" luôn nằm - bị cắt mất. */}
        <div className="absolute inset-0 overflow-hidden">
          <iframe
            src={SPLINE_HERO}
            title="L&P 3D scene"
            className="w-full"
            style={{ border: "none", height: "calc(100% + 60px)" }}
            loading="lazy"
          />
        </div>
        {/* lớp phủ để chữ luôn đọc rõ trên nền 3D, đồng thời giữ tông đen-xám-trắng */}
        <div
          className="absolute inset-0 pointer-events-none"
          style={{ background: `linear-gradient(90deg, ${theme.bg} 0%, ${theme.bg}cc 32%, transparent 62%)` }}
        />
        <div className="relative z-10 px-10 pt-20 pb-24 max-w-xl">
          <h1 style={{ fontFamily: "'Sora',sans-serif", color: theme.text }} className="text-5xl font-extrabold leading-tight mb-5">
            Sửa xe tin cậy.<br />Chăm sóc trọn đời.
          </h1>
          <p style={{ color: theme.textDim }} className="text-base mb-8 leading-relaxed">
            {BRAND.full} — hệ thống quản lý gara hiện đại, minh bạch chi phí,
            có AI kiểm tra hóa đơn để bạn luôn yên tâm về từng đồng đã chi.
          </p>
          <Btn theme={theme} variant="primary" onClick={onSignup}>Đăng ký ngay</Btn>
        </div>
      </div>

      {/* SHOWCASE - Spline 3D thứ hai, đặt trong khối riêng bên dưới hero */}
      <div className="px-10 py-16">
        <div className="text-center mb-8">
          <div style={{ fontFamily: "'Sora',sans-serif", color: theme.text }} className="text-2xl font-bold mb-2">
            Trải nghiệm không gian gara 3D
          </div>
          <div style={{ color: theme.textMute }} className="text-sm">Xoay, phóng to để khám phá dịch vụ của chúng tôi</div>
        </div>
        <div
          className="rounded-2xl overflow-hidden border mx-auto"
          style={{ borderColor: theme.cardBorder, maxWidth: 980, height: 420, background: theme.card }}
        >
          <iframe
            src={SPLINE_SHOWCASE}
            title="L&P 3D showcase"
            className="w-full"
            style={{ border: "none", height: "calc(100% + 60px)" }}
            loading="lazy"
          />
        </div>
      </div>

      <div className="text-center py-8 text-xs" style={{ color: theme.textMute, borderTop: `1px solid ${theme.navBorder}` }}>
        © 2024 {BRAND.full}.
      </div>
    </div>
  );
}
