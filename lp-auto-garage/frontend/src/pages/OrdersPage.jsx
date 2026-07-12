import { useEffect, useState } from "react";
import { Plus, Pencil, X } from "lucide-react";
import Card from "../components/Card";
import SearchBox from "../components/SearchBox";
import Btn from "../components/Btn";
import Table from "../components/Table";
import Pagination from "../components/Pagination";
import Modal from "../components/Modal";
import Field from "../components/Field";
import StatusTag from "../components/StatusTag";
import { usePagedApi } from "../hooks/usePagedApi";
import { listOrders, createOrder } from "../api/orders";
import { listCustomers } from "../api/customers";
import { listVehicles } from "../api/vehicles";
import { listServices } from "../api/services";
import { listParts } from "../api/parts";
import { money } from "../data/mockData";

const STATUS_LABEL = { cho_kiem_tra: "Chờ kiểm tra", dang_sua: "Đang sửa", hoan_thanh: "Hoàn thành" };

export default function OrdersPage({ theme, onOpenInvoice }) {
  const { items, totalPages, page, setPage, search, setSearch, loading, error, reload } = usePagedApi(listOrders);
  const [open, setOpen] = useState(false);

  return (
    <div className="p-6">
      <Card theme={theme}>
        <div className="flex gap-3 mb-4">
          <SearchBox theme={theme} value={search} onChange={setSearch} placeholder="Tìm kiếm phiếu..." />
          <Btn theme={theme} icon={Plus} onClick={() => setOpen(true)}>Tạo phiếu sửa chữa</Btn>
        </div>

        {loading && <div className="text-xs py-6 text-center" style={{ color: theme.textMute }}>Đang tải dữ liệu...</div>}
        {error && <div className="text-xs py-6 text-center" style={{ color: "#dc2626" }}>{error}</div>}

        {!loading && !error && (
          <>
            <Table theme={theme} headers={["Mã phiếu", "Khách hàng", "Xe", "Lỗi ban đầu", "Trạng thái", "Ngày nhận", "Thao tác"]}>
              {items.map((o) => (
                <tr
                  key={o.id}
                  className="border-b cursor-pointer hover:opacity-80"
                  style={{ borderColor: theme.rowBorder }}
                  onClick={() => onOpenInvoice(o.id)}
                >
                  <td className="py-2 px-2" style={{ color: theme.textDim }}>{o.code}</td>
                  <td className="py-2 px-2" style={{ color: theme.text }}>{o.customer_name}</td>
                  <td className="py-2 px-2" style={{ color: theme.text }}>{o.plate}</td>
                  <td className="py-2 px-2" style={{ color: theme.textMute }}>{o.issue || "—"}</td>
                  <td className="py-2 px-2"><StatusTag status={STATUS_LABEL[o.status] || o.status} /></td>
                  <td className="py-2 px-2" style={{ color: theme.textMute }}>
                    {o.received_at ? new Date(o.received_at).toLocaleDateString("vi-VN") : ""}
                  </td>
                  <td className="py-2 px-2"><Pencil size={13} style={{ color: theme.textDim }} /></td>
                </tr>
              ))}
              {items.length === 0 && (
                <tr><td colSpan={7} className="py-6 text-center text-xs" style={{ color: theme.textMute }}>Chưa có phiếu sửa chữa nào.</td></tr>
              )}
            </Table>
            <Pagination theme={theme} page={page} totalPages={totalPages} onChange={setPage} />
          </>
        )}
      </Card>

      {open && (
        <CreateOrderModal
          theme={theme}
          onClose={() => setOpen(false)}
          onCreated={() => { setOpen(false); reload(); }}
        />
      )}
    </div>
  );
}

function CreateOrderModal({ theme, onClose, onCreated }) {
  const [customers, setCustomers] = useState([]);
  const [vehicles, setVehicles] = useState([]);
  const [services, setServices] = useState([]);
  const [parts, setParts] = useState([]);

  const [customerId, setCustomerId] = useState("");
  const [vehicleId, setVehicleId] = useState("");
  const [issue, setIssue] = useState("");
  const [receivedAt, setReceivedAt] = useState(new Date().toISOString().slice(0, 10));
  const [chosenServices, setChosenServices] = useState([]); // [{serviceId, qty}]
  const [chosenParts, setChosenParts] = useState([]); // [{partId, qty}]
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    listCustomers({ limit: 200 }).then((r) => setCustomers(r.data || [])).catch(() => {});
    listVehicles({ limit: 200 }).then((r) => setVehicles(r.data || [])).catch(() => {});
    listServices({ limit: 200 }).then((r) => setServices(r.data || [])).catch(() => {});
    listParts({ limit: 200 }).then((r) => setParts(r.data || [])).catch(() => {});
  }, []);

  const vehiclesOfCustomer = customerId
    ? vehicles.filter((v) => String(v.customer_id) === String(customerId))
    : vehicles;

  const addServiceRow = () => setChosenServices([...chosenServices, { serviceId: "", qty: 1 }]);
  const addPartRow = () => setChosenParts([...chosenParts, { partId: "", qty: 1 }]);

  const submit = async () => {
    if (!customerId || !vehicleId || !receivedAt) {
      setError("Vui lòng chọn khách hàng, xe và ngày nhận.");
      return;
    }
    setSaving(true);
    setError("");
    try {
      await createOrder({
        customerId: Number(customerId),
        vehicleId: Number(vehicleId),
        issue,
        receivedAt,
        services: chosenServices.filter((s) => s.serviceId).map((s) => ({ serviceId: Number(s.serviceId), qty: Number(s.qty) || 1 })),
        parts: chosenParts.filter((p) => p.partId).map((p) => ({ partId: Number(p.partId), qty: Number(p.qty) || 1 })),
      });
      onCreated();
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal theme={theme} title="Tạo phiếu sửa chữa" onClose={onClose}>
      <div className="mb-3">
        <label style={{ color: theme.textMute }} className="text-[11px] block mb-1">Khách hàng</label>
        <select
          value={customerId}
          onChange={(e) => { setCustomerId(e.target.value); setVehicleId(""); }}
          className="w-full rounded-lg px-3 py-2 text-sm outline-none border"
          style={{ background: theme.inputBg, borderColor: theme.inputBorder, color: theme.text }}
        >
          <option value="">-- Chọn khách hàng --</option>
          {customers.map((c) => <option key={c.id} value={c.id}>{c.name} ({c.phone})</option>)}
        </select>
      </div>

      <div className="mb-3">
        <label style={{ color: theme.textMute }} className="text-[11px] block mb-1">Xe</label>
        <select
          value={vehicleId}
          onChange={(e) => setVehicleId(e.target.value)}
          className="w-full rounded-lg px-3 py-2 text-sm outline-none border"
          style={{ background: theme.inputBg, borderColor: theme.inputBorder, color: theme.text }}
        >
          <option value="">-- Chọn xe --</option>
          {vehiclesOfCustomer.map((v) => <option key={v.id} value={v.id}>{v.plate} - {v.brand} {v.model}</option>)}
        </select>
      </div>

      <Field theme={theme} label="Lỗi ban đầu" value={issue} onChange={(e) => setIssue(e.target.value)} />
      <Field theme={theme} label="Ngày nhận" type="date" value={receivedAt} onChange={(e) => setReceivedAt(e.target.value)} />

      <div className="mb-3">
        <div className="flex items-center justify-between mb-1">
          <label style={{ color: theme.textMute }} className="text-[11px]">Dịch vụ</label>
          <button onClick={addServiceRow} style={{ color: theme.text }} className="text-[11px] font-medium hover:opacity-70">+ Thêm dòng</button>
        </div>
        {chosenServices.map((row, i) => (
          <div key={i} className="flex gap-2 mb-1.5">
            <select
              value={row.serviceId}
              onChange={(e) => {
                const next = [...chosenServices]; next[i].serviceId = e.target.value; setChosenServices(next);
              }}
              className="flex-1 rounded-lg px-2 py-1.5 text-xs outline-none border"
              style={{ background: theme.inputBg, borderColor: theme.inputBorder, color: theme.text }}
            >
              <option value="">-- Chọn dịch vụ --</option>
              {services.map((s) => <option key={s.id} value={s.id}>{s.name} ({money(s.price)})</option>)}
            </select>
            <input
              type="number" min="1" value={row.qty}
              onChange={(e) => { const next = [...chosenServices]; next[i].qty = e.target.value; setChosenServices(next); }}
              className="w-16 rounded-lg px-2 py-1.5 text-xs outline-none border"
              style={{ background: theme.inputBg, borderColor: theme.inputBorder, color: theme.text }}
            />
            <button onClick={() => setChosenServices(chosenServices.filter((_, k) => k !== i))} style={{ color: theme.textMute }}>
              <X size={14} />
            </button>
          </div>
        ))}
      </div>

      <div className="mb-4">
        <div className="flex items-center justify-between mb-1">
          <label style={{ color: theme.textMute }} className="text-[11px]">Phụ tùng</label>
          <button onClick={addPartRow} style={{ color: theme.text }} className="text-[11px] font-medium hover:opacity-70">+ Thêm dòng</button>
        </div>
        {chosenParts.map((row, i) => (
          <div key={i} className="flex gap-2 mb-1.5">
            <select
              value={row.partId}
              onChange={(e) => { const next = [...chosenParts]; next[i].partId = e.target.value; setChosenParts(next); }}
              className="flex-1 rounded-lg px-2 py-1.5 text-xs outline-none border"
              style={{ background: theme.inputBg, borderColor: theme.inputBorder, color: theme.text }}
            >
              <option value="">-- Chọn phụ tùng --</option>
              {parts.map((p) => <option key={p.id} value={p.id}>{p.name} ({money(p.price)}, còn {p.stock})</option>)}
            </select>
            <input
              type="number" min="1" value={row.qty}
              onChange={(e) => { const next = [...chosenParts]; next[i].qty = e.target.value; setChosenParts(next); }}
              className="w-16 rounded-lg px-2 py-1.5 text-xs outline-none border"
              style={{ background: theme.inputBg, borderColor: theme.inputBorder, color: theme.text }}
            />
            <button onClick={() => setChosenParts(chosenParts.filter((_, k) => k !== i))} style={{ color: theme.textMute }}>
              <X size={14} />
            </button>
          </div>
        ))}
      </div>

      {error && <div className="text-[11px] mb-3" style={{ color: "#dc2626" }}>{error}</div>}
      <Btn theme={theme} onClick={submit}>{saving ? "Đang tạo phiếu..." : "Tạo phiếu sửa chữa"}</Btn>
    </Modal>
  );
}
