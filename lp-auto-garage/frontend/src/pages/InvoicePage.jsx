import { useEffect, useState } from "react";
import { ArrowLeft, Printer, CreditCard, Save } from "lucide-react";
import Card from "../components/Card";
import Btn from "../components/Btn";
import Table from "../components/Table";
import Field from "../components/Field";
import { money } from "../data/mockData";
import { getInvoice, saveInvoice } from "../api/invoices";

export default function InvoicePage({ theme, orderId, setPage }) {
  const [inv, setInv] = useState(null);
  const [discount, setDiscount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [savedMsg, setSavedMsg] = useState("");

  const load = () => {
    setLoading(true);
    setError("");
    getInvoice(orderId)
      .then((res) => { setInv(res); setDiscount(res.discount || 0); })
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  };

  useEffect(load, [orderId]);

  if (loading) return <div className="p-6 text-xs" style={{ color: theme.textMute }}>Đang tải hóa đơn...</div>;
  if (error) return <div className="p-6 text-xs" style={{ color: "#dc2626" }}>{error}</div>;
  if (!inv) return null;

  const declaredTotal = inv.svcTotal + inv.partsTotal - Number(discount || 0);

  const save = async () => {
    setSaving(true);
    try {
      await saveInvoice(orderId, { discount: Number(discount) || 0, declaredTotal, isPaid: inv.isPaid });
      setSavedMsg("Đã lưu hóa đơn.");
      setTimeout(() => setSavedMsg(""), 2000);
      load();
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="p-6">
      <div className="flex items-center justify-between mb-4">
        <button onClick={() => setPage("orders")} style={{ color: theme.textMute }} className="flex items-center gap-1.5 text-xs hover:opacity-70">
          <ArrowLeft size={14} /> Quay lại
        </button>
        <div className="flex gap-2">
          <Btn theme={theme} variant="secondary" icon={Printer}>In hóa đơn</Btn>
          <Btn theme={theme} icon={CreditCard} onClick={() => setPage("ai", orderId)}>Kiểm tra AI</Btn>
        </div>
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <Card theme={theme}>
          <div style={{ color: theme.text }} className="text-sm font-medium mb-3">Thông tin khách hàng</div>
          <div className="space-y-2 text-xs">
            <Row theme={theme} label="Khách hàng" value={inv.order.customer_name} />
            <Row theme={theme} label="SĐT" value={inv.order.phone} />
            <Row theme={theme} label="Địa chỉ" value={inv.order.address} />
          </div>
          <div style={{ color: theme.text }} className="text-sm font-medium mt-5 mb-3">Thông tin xe</div>
          <div className="space-y-2 text-xs">
            <Row theme={theme} label="Biển số" value={inv.order.plate} />
            <Row theme={theme} label="Hãng xe" value={inv.order.brand} />
            <Row theme={theme} label="Dòng xe" value={inv.order.model} />
            <Row theme={theme} label="Số km" value={`${(inv.order.mileage || 0).toLocaleString("vi-VN")} km`} />
          </div>
        </Card>
        <Card theme={theme} className="lg:col-span-2">
          <div className="flex items-center justify-between mb-3">
            <div style={{ color: theme.text }} className="text-sm font-medium">Dịch vụ</div>
            <span
              className="text-[11px] px-2 py-0.5 rounded font-medium"
              style={
                inv.isPaid
                  ? { background: "#16a34a1c", color: "#16a34a" }
                  : { background: "#d977061c", color: "#d97706" }
              }
            >
              {inv.isPaid ? "Đã thanh toán" : "Chưa thanh toán"}
            </span>
          </div>
          <Table theme={theme} headers={["Dịch vụ", "Số lượng", "Đơn giá", "Thành tiền"]}>
            {inv.services.map((s, i) => (
              <tr key={i} className="border-b" style={{ borderColor: theme.rowBorder }}>
                <td className="py-2 px-2" style={{ color: theme.text }}>{s.name}</td>
                <td className="py-2 px-2" style={{ color: theme.textMute }}>{s.qty}</td>
                <td className="py-2 px-2" style={{ color: theme.textMute }}>{money(s.price)}</td>
                <td className="py-2 px-2" style={{ color: theme.text }}>{money(s.qty * s.price)}</td>
              </tr>
            ))}
            {inv.services.length === 0 && <tr><td colSpan={4} className="py-3 text-center text-xs" style={{ color: theme.textMute }}>Không có dịch vụ.</td></tr>}
          </Table>
          <div style={{ color: theme.text }} className="text-sm font-medium mt-5 mb-3">Phụ tùng</div>
          <Table theme={theme} headers={["Phụ tùng", "Số lượng", "Đơn giá", "Thành tiền"]}>
            {inv.parts.map((p, i) => (
              <tr key={i} className="border-b" style={{ borderColor: theme.rowBorder }}>
                <td className="py-2 px-2" style={{ color: theme.text }}>{p.name}</td>
                <td className="py-2 px-2" style={{ color: theme.textMute }}>{p.qty}</td>
                <td className="py-2 px-2" style={{ color: theme.textMute }}>{money(p.price)}</td>
                <td className="py-2 px-2" style={{ color: theme.text }}>{money(p.qty * p.price)}</td>
              </tr>
            ))}
            {inv.parts.length === 0 && <tr><td colSpan={4} className="py-3 text-center text-xs" style={{ color: theme.textMute }}>Không có phụ tùng.</td></tr>}
          </Table>

          <div className="mt-4 space-y-2 text-xs border-t pt-3" style={{ borderColor: theme.cardBorder }}>
            <div className="flex justify-between"><span style={{ color: theme.textMute }}>Tiền dịch vụ</span><span style={{ color: theme.text }}>{money(inv.svcTotal)}</span></div>
            <div className="flex justify-between"><span style={{ color: theme.textMute }}>Tiền phụ tùng</span><span style={{ color: theme.text }}>{money(inv.partsTotal)}</span></div>
            <div className="flex items-center justify-between">
              <span style={{ color: theme.textMute }}>Giảm giá</span>
              <input
                type="number"
                value={discount}
                onChange={(e) => setDiscount(e.target.value)}
                className="w-32 text-right rounded-lg px-2 py-1 text-xs outline-none border"
                style={{ background: theme.inputBg, borderColor: theme.inputBorder, color: theme.text }}
              />
            </div>
            <div className="flex justify-between text-sm font-semibold pt-1">
              <span style={{ color: theme.textDim }}>Tổng cộng</span>
              <span style={{ color: theme.text }}>{money(declaredTotal)}</span>
            </div>
          </div>

          {savedMsg && <div className="text-[11px] mt-3" style={{ color: "#16a34a" }}>{savedMsg}</div>}
          <div className="mt-3">
            <Btn theme={theme} icon={Save} onClick={save}>{saving ? "Đang lưu..." : "Lưu hóa đơn"}</Btn>
          </div>
        </Card>
      </div>
    </div>
  );
}

function Row({ theme, label, value }) {
  return (
    <div className="flex justify-between">
      <span style={{ color: theme.textMute }}>{label}</span>
      <span style={{ color: theme.text }}>{value || "—"}</span>
    </div>
  );
}
