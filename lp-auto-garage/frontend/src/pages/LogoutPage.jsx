import { CheckCircle2 } from "lucide-react";
import { BRAND } from "../theme/brand";
import GrainOverlay from "../components/GrainOverlay";

export default function LogoutPage({ theme, onLogout }) {
  return (
    <div
      className="w-full flex items-center justify-center relative overflow-hidden"
      style={{ background: theme.bg, fontFamily: "'Manrope',sans-serif", minHeight: "100vh", height: "100vh" }}
    >
      <GrainOverlay opacity={0.045} />
      <div
        className="absolute rounded-full pointer-events-none"
        style={{ width: 460, height: 460, bottom: -160, right: -120, background: `radial-gradient(circle,${theme.cardBorder} 0%,transparent 70%)`, opacity: 0.5, filter: "blur(10px)" }}
      />
      <div
        className="relative z-10 w-[340px] rounded-2xl p-8 border text-center"
        style={{ background: theme.card, borderColor: theme.cardBorder, boxShadow: theme.shadow }}
      >
        <div style={{ background: theme.text }} className="w-14 h-14 rounded-2xl flex items-center justify-center mx-auto mb-4">
          <CheckCircle2 size={26} color={theme.bg} />
        </div>
        <div style={{ fontFamily: "'Sora',sans-serif", color: theme.text }} className="font-bold mb-1">Đăng xuất thành công!</div>
        <div style={{ color: theme.textMute }} className="text-xs mb-5">Hẹn gặp lại bạn tại {BRAND.full}.</div>
        <button
          onClick={onLogout}
          style={{ background: theme.accentBg, color: theme.accentText }}
          className="w-full text-sm font-semibold py-3 rounded-xl hover:opacity-90 transition"
        >
          Quay lại đăng nhập
        </button>
      </div>
    </div>
  );
}
