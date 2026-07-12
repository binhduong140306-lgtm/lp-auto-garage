import { useState } from "react";
import { BRAND } from "../theme/brand";
import Field from "../components/Field";
import GrainOverlay from "../components/GrainOverlay";
import CarGlyph from "../components/CarGlyph";

export default function LoginPage({ theme, onLogin, onBack }) {
  const [u, setU] = useState("");
  const [p, setP] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const submit = async () => {
    if (!u || !p) {
      setError("Vui lòng nhập tên đăng nhập và mật khẩu.");
      return;
    }
    setError("");
    setLoading(true);
    try {
      await onLogin(u, p);
    } catch (err) {
      setError(err.message || "Đăng nhập thất bại, vui lòng thử lại.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="w-full flex items-center justify-center relative overflow-hidden"
      style={{ background: theme.bg, fontFamily: "'Manrope',sans-serif", minHeight: "100vh", height: "100vh" }}
    >
      <GrainOverlay opacity={0.045} />
      <div
        className="absolute rounded-full pointer-events-none"
        style={{ width: 620, height: 620, top: -220, left: -200, background: `radial-gradient(circle,${theme.cardBorder} 0%,transparent 68%)`, opacity: 0.5, filter: "blur(6px)" }}
      />
      <CarGlyph
        className="absolute pointer-events-none select-none"
        style={{ width: 620, right: -60, bottom: -10, opacity: theme.mode === "dark" ? 0.35 : 0.18 }}
      />
      <div className="absolute inset-0 pointer-events-none" style={{ background: `linear-gradient(180deg,transparent 40%,${theme.bg} 96%)` }} />

      <div
        className="relative z-10 w-[380px] rounded-2xl p-8 border"
        style={{ background: theme.card, borderColor: theme.cardBorder, boxShadow: theme.shadow }}
      >
        {onBack && (
          <button onClick={onBack} style={{ color: theme.textMute }} className="text-[11px] mb-4 hover:opacity-70">
            ← Quay lại trang chủ
          </button>
        )}
        <div className="flex flex-col items-center mb-7">
          <div style={{ background: theme.text }} className="w-14 h-14 rounded-2xl flex items-center justify-center mb-3">
            <span style={{ fontFamily: "'Sora',sans-serif", color: theme.bg }} className="font-extrabold text-xl">L&P</span>
          </div>
          <div style={{ fontFamily: "'Sora',sans-serif", color: theme.text }} className="font-bold text-lg tracking-tight">{BRAND.full}</div>
          <div style={{ color: theme.textMute }} className="text-xs mt-0.5">{BRAND.tagline}</div>
        </div>
        <div style={{ color: theme.textDim }} className="text-xs font-medium mb-4 uppercase tracking-wider text-center">
          Đăng nhập hệ thống
        </div>
        <Field theme={theme} label="Tên đăng nhập" placeholder="admin" value={u} onChange={(e) => setU(e.target.value)} />
        <Field theme={theme} label="Mật khẩu" type="password" placeholder="••••••••" value={p} onChange={(e) => setP(e.target.value)} />
        {error && <div className="text-[11px] mb-3" style={{ color: "#dc2626" }}>{error}</div>}
        <div className="flex items-center justify-between text-[11px] mb-5 mt-2" style={{ color: theme.textMute }}>
          <label className="flex items-center gap-1.5 cursor-pointer">
            <input type="checkbox" /> Ghi nhớ đăng nhập
          </label>
          <span className="hover:opacity-70 cursor-pointer">Quên mật khẩu?</span>
        </div>
        <button
          onClick={submit}
          disabled={loading}
          style={{ background: theme.accentBg, color: theme.accentText, opacity: loading ? 0.7 : 1 }}
          className="w-full text-sm font-semibold py-3 rounded-xl tracking-wide hover:opacity-90 transition"
        >
          {loading ? "ĐANG ĐĂNG NHẬP..." : "ĐĂNG NHẬP"}
        </button>
        <div style={{ color: theme.textMute }} className="text-center text-[11px] mt-6">
          © 2024 {BRAND.full}. All rights reserved.
        </div>
      </div>
    </div>
  );
}
