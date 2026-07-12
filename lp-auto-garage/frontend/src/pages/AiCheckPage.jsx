import { useState } from "react";
import { Sparkles, CheckCircle2, AlertTriangle } from "lucide-react";
import Card from "../components/Card";
import Btn from "../components/Btn";
import { money } from "../data/mockData";
import { aiCheckInvoice } from "../api/invoices";

export default function AiCheckPage({ theme, orderId }) {
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const check = async () => {
    setLoading(true);
    setError("");
    setResult(null);
    try {
      const res = await aiCheckInvoice(orderId);
      setResult(res);
    } catch (err) {
      setError(err.message || "Không thể kiểm tra hóa đơn lúc này.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="p-6 grid grid-cols-1 lg:grid-cols-2 gap-5">
      <Card theme={theme}>
        <div style={{ color: theme.text }} className="text-sm font-medium mb-3">Kiểm tra hóa đơn bằng AI</div>
        <div style={{ color: theme.textMute }} className="text-xs mb-4 leading-relaxed">
          Bấm nút bên dưới để gửi hóa đơn của phiếu sửa chữa này sang service AI (Java, Spring Boot)
          — service sẽ đối chiếu tổng tiền và đưa ra gợi ý bảo dưỡng dựa trên số km xe đã đi.
        </div>
        <Btn theme={theme} icon={Sparkles} onClick={check}>{loading ? "Đang kiểm tra..." : "AI KIỂM TRA"}</Btn>
        {error && (
          <div className="text-[11px] mt-3" style={{ color: "#dc2626" }}>
            {error}
            {error.toLowerCase().includes("ai") && (
              <div className="mt-1" style={{ color: theme.textMute }}>
                Kiểm tra service Java đã chạy chưa (mặc định <code>http://localhost:8080</code>) và hóa đơn đã được lưu trước đó chưa.
              </div>
            )}
          </div>
        )}
      </Card>

      <Card theme={theme}>
        <div style={{ color: theme.text }} className="text-sm font-medium mb-3">Kết quả kiểm tra của AI</div>
        {!result && !loading && !error && (
          <div style={{ color: theme.textMute }} className="text-xs">Nhấn "AI Kiểm tra" để bắt đầu phân tích hóa đơn.</div>
        )}
        {loading && <div style={{ color: theme.textMute }} className="text-xs">Đang phân tích số liệu hóa đơn…</div>}
        {result && (
          <div className="space-y-3">
            <div className="flex items-center gap-2 p-2.5 rounded-lg" style={{ background: theme.hoverBg }}>
              {result.valid ? <CheckCircle2 size={16} color="#16a34a" /> : <AlertTriangle size={16} color="#dc2626" />}
              <span style={{ color: result.valid ? "#16a34a" : "#dc2626" }} className="text-xs font-medium">
                {result.valid ? "Hóa đơn hợp lệ" : "Phát hiện sai lệch trong hóa đơn"}
              </span>
            </div>
            {result.valid
              ? <div style={{ color: theme.textMute }} className="text-[11px]">Không phát hiện sai sót. Tổng tiền khớp với chi tiết dịch vụ và phụ tùng.</div>
              : (result.issues || []).map((i, k) => <div key={k} className="text-[11px]" style={{ color: "#dc2626" }}>• {i}</div>)}

            <div style={{ color: theme.text }} className="text-xs font-medium mt-3">Gợi ý dịch vụ phù hợp với xe</div>
            {(!result.suggestions || result.suggestions.length === 0) && <div className="text-[11px]" style={{ color: theme.textMute }}>Chưa có gợi ý thêm.</div>}
            {(result.suggestions || []).map((s, k) => <div key={k} className="text-[11px]" style={{ color: theme.textDim }}>• {s}</div>)}

            <div style={{ color: theme.text }} className="text-xs font-medium mt-3">Gợi ý phụ tùng cần thay thế</div>
            {(!result.partSuggestions || result.partSuggestions.length === 0) && <div className="text-[11px]" style={{ color: theme.textMute }}>Chưa có gợi ý thêm.</div>}
            {(result.partSuggestions || []).map((s, k) => <div key={k} className="text-[11px]" style={{ color: theme.textDim }}>• {s}</div>)}

            <div className="text-[10px] pt-2 mt-2 border-t" style={{ color: theme.textMute, borderColor: theme.cardBorder }}>
              Tổng tính lại: {money(result.computedTotal)} · Tiền dịch vụ: {money(result.svcTotal)} · Tiền phụ tùng: {money(result.partsTotal)}
            </div>
          </div>
        )}
      </Card>
    </div>
  );
}
