import { useEffect, useState } from "react";
import { Plus, Pencil, Trash2 } from "lucide-react";
import Card from "../components/Card";
import SearchBox from "../components/SearchBox";
import Btn from "../components/Btn";
import Table from "../components/Table";
import Pagination from "../components/Pagination";
import Modal from "../components/Modal";
import Field from "../components/Field";
import { usePagedApi } from "../hooks/usePagedApi";
import { listVehicles, createVehicle, updateVehicle, deleteVehicle } from "../api/vehicles";
import { listCustomers } from "../api/customers";

export default function VehiclesPage({ theme }) {
  const { items, totalPages, page, setPage, search, setSearch, loading, error, reload } = usePagedApi(listVehicles);
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [customers, setCustomers] = useState([]);
  const [form, setForm] = useState({ plate: "", customerId: "", brand: "", model: "", year: "", mileage: "" });
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState("");

  useEffect(() => {
    if (open && !editing) {
      listCustomers({ limit: 100 }).then((res) => setCustomers(res.data || [])).catch(() => {});
    }
  }, [open, editing]);

  const openAdd = () => {
    setEditing(null);
    setForm({ plate: "", customerId: "", brand: "", model: "", year: "", mileage: "" });
    setFormError("");
    setOpen(true);
  };

  const openEdit = (v) => {
    setEditing(v);
    setForm({ plate: v.plate, customerId: v.customer_id, brand: v.brand || "", model: v.model || "", year: v.year || "", mileage: v.mileage || "" });
    setFormError("");
    setOpen(true);
  };

  const save = async () => {
    if (!editing && (!form.plate || !form.customerId)) {
      setFormError("Vui lòng nhập biển số và chọn khách hàng.");
      return;
    }
    setSaving(true);
    setFormError("");
    try {
      if (editing) {
        // Backend chỉ cho sửa hãng/dòng/năm/số km - biển số và chủ xe giữ nguyên
        await updateVehicle(editing.id, {
          brand: form.brand,
          model: form.model,
          year: Number(form.year) || null,
          mileage: Number(form.mileage) || 0,
        });
      } else {
        await createVehicle({
          ...form,
          customerId: Number(form.customerId),
          year: Number(form.year) || null,
          mileage: Number(form.mileage) || 0,
        });
      }
      setOpen(false);
      reload();
    } catch (err) {
      setFormError(err.message);
    } finally {
      setSaving(false);
    }
  };

  const remove = async (id) => {
    try {
      await deleteVehicle(id);
      reload();
    } catch (err) {
      alert(err.message);
    }
  };

  return (
    <div className="p-6">
      <Card theme={theme}>
        <div className="flex gap-3 mb-4">
          <SearchBox theme={theme} value={search} onChange={setSearch} placeholder="Tìm kiếm xe..." />
          <Btn theme={theme} icon={Plus} onClick={openAdd}>Thêm xe</Btn>
        </div>

        {loading && <div className="text-xs py-6 text-center" style={{ color: theme.textMute }}>Đang tải dữ liệu...</div>}
        {error && <div className="text-xs py-6 text-center" style={{ color: "#dc2626" }}>{error}</div>}

        {!loading && !error && (
          <>
            <Table theme={theme} headers={["Biển số", "Hãng xe", "Dòng xe", "Năm SX", "Chủ xe", "Số km", "Thao tác"]}>
              {items.map((v) => (
                <tr key={v.id} className="border-b" style={{ borderColor: theme.rowBorder }}>
                  <td className="py-2 px-2" style={{ color: theme.textDim }}>{v.plate}</td>
                  <td className="py-2 px-2" style={{ color: theme.text }}>{v.brand}</td>
                  <td className="py-2 px-2" style={{ color: theme.text }}>{v.model}</td>
                  <td className="py-2 px-2" style={{ color: theme.textMute }}>{v.year}</td>
                  <td className="py-2 px-2" style={{ color: theme.textMute }}>{v.owner_name}</td>
                  <td className="py-2 px-2" style={{ color: theme.textMute }}>{(v.mileage || 0).toLocaleString("vi-VN")} km</td>
                  <td className="py-2 px-2 flex gap-2">
                    <Pencil size={13} style={{ color: theme.textDim }} className="cursor-pointer" onClick={() => openEdit(v)} />
                    <Trash2 size={13} style={{ color: "#dc2626" }} className="cursor-pointer" onClick={() => remove(v.id)} />
                  </td>
                </tr>
              ))}
              {items.length === 0 && (
                <tr>
                  <td colSpan={7} className="py-6 text-center text-xs" style={{ color: theme.textMute }}>Chưa có xe nào.</td>
                </tr>
              )}
            </Table>
            <Pagination theme={theme} page={page} totalPages={totalPages} onChange={setPage} />
          </>
        )}
      </Card>

      {open && (
        <Modal theme={theme} title={editing ? "Sửa xe" : "Thêm xe"} onClose={() => setOpen(false)}>
          <Field theme={theme} label="Biển số" value={form.plate} disabled={!!editing} onChange={(e) => setForm({ ...form, plate: e.target.value })} />
          {!editing && (
            <div className="mb-3">
              <label style={{ color: theme.textMute }} className="text-[11px] block mb-1">Chủ xe</label>
              <select
                value={form.customerId}
                onChange={(e) => setForm({ ...form, customerId: e.target.value })}
                className="w-full rounded-lg px-3 py-2 text-sm outline-none border"
                style={{ background: theme.inputBg, borderColor: theme.inputBorder, color: theme.text }}
              >
                <option value="">-- Chọn khách hàng --</option>
                {customers.map((c) => (
                  <option key={c.id} value={c.id}>{c.name} ({c.phone})</option>
                ))}
              </select>
            </div>
          )}
          <Field theme={theme} label="Hãng xe" value={form.brand} onChange={(e) => setForm({ ...form, brand: e.target.value })} />
          <Field theme={theme} label="Dòng xe" value={form.model} onChange={(e) => setForm({ ...form, model: e.target.value })} />
          <Field theme={theme} label="Năm SX" value={form.year} onChange={(e) => setForm({ ...form, year: e.target.value })} />
          <Field theme={theme} label="Số km" value={form.mileage} onChange={(e) => setForm({ ...form, mileage: e.target.value })} />
          {formError && <div className="text-[11px] mb-3" style={{ color: "#dc2626" }}>{formError}</div>}
          <Btn theme={theme} onClick={save}>{saving ? "Đang lưu..." : editing ? "Cập nhật" : "Lưu xe"}</Btn>
        </Modal>
      )}
    </div>
  );
}
