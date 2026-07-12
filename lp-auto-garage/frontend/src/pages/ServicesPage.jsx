import { useState } from "react";
import { Plus, Pencil, Trash2 } from "lucide-react";
import Card from "../components/Card";
import SearchBox from "../components/SearchBox";
import Btn from "../components/Btn";
import Table from "../components/Table";
import Pagination from "../components/Pagination";
import Modal from "../components/Modal";
import Field from "../components/Field";
import { usePagedApi } from "../hooks/usePagedApi";
import { listServices, createService, updateService, deleteService } from "../api/services";
import { money } from "../data/mockData";

export default function ServicesPage({ theme }) {
  const { items, totalPages, page, setPage, search, setSearch, loading, error, reload } = usePagedApi(listServices);
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState({ name: "", price: "" });
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState("");

  const openAdd = () => { setEditing(null); setForm({ name: "", price: "" }); setFormError(""); setOpen(true); };
  const openEdit = (s) => { setEditing(s); setForm({ name: s.name, price: s.price }); setFormError(""); setOpen(true); };

  const save = async () => {
    if (!form.name || !form.price) {
      setFormError("Vui lòng nhập tên dịch vụ và giá.");
      return;
    }
    setSaving(true);
    setFormError("");
    try {
      const payload = { name: form.name, price: Number(form.price) };
      if (editing) await updateService(editing.id, payload);
      else await createService(payload);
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
      await deleteService(id);
      reload();
    } catch (err) {
      alert(err.message);
    }
  };

  return (
    <div className="p-6">
      <Card theme={theme}>
        <div className="flex gap-3 mb-4">
          <SearchBox theme={theme} value={search} onChange={setSearch} placeholder="Tìm kiếm dịch vụ..." />
          <Btn theme={theme} icon={Plus} onClick={openAdd}>Thêm dịch vụ</Btn>
        </div>

        {loading && <div className="text-xs py-6 text-center" style={{ color: theme.textMute }}>Đang tải dữ liệu...</div>}
        {error && <div className="text-xs py-6 text-center" style={{ color: "#dc2626" }}>{error}</div>}

        {!loading && !error && (
          <>
            <Table theme={theme} headers={["Mã DV", "Tên dịch vụ", "Giá dịch vụ", "Thao tác"]}>
              {items.map((s) => (
                <tr key={s.id} className="border-b" style={{ borderColor: theme.rowBorder }}>
                  <td className="py-2 px-2" style={{ color: theme.textDim }}>{s.code}</td>
                  <td className="py-2 px-2" style={{ color: theme.text }}>{s.name}</td>
                  <td className="py-2 px-2" style={{ color: theme.textMute }}>{money(s.price)}</td>
                  <td className="py-2 px-2 flex gap-2">
                    <Pencil size={13} style={{ color: theme.textDim }} className="cursor-pointer" onClick={() => openEdit(s)} />
                    <Trash2 size={13} style={{ color: "#dc2626" }} className="cursor-pointer" onClick={() => remove(s.id)} />
                  </td>
                </tr>
              ))}
              {items.length === 0 && (
                <tr><td colSpan={4} className="py-6 text-center text-xs" style={{ color: theme.textMute }}>Chưa có dịch vụ nào.</td></tr>
              )}
            </Table>
            <Pagination theme={theme} page={page} totalPages={totalPages} onChange={setPage} />
          </>
        )}
      </Card>

      {open && (
        <Modal theme={theme} title={editing ? "Sửa dịch vụ" : "Thêm dịch vụ"} onClose={() => setOpen(false)}>
          <Field theme={theme} label="Tên dịch vụ" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
          <Field theme={theme} label="Giá dịch vụ (đ)" value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} />
          {formError && <div className="text-[11px] mb-3" style={{ color: "#dc2626" }}>{formError}</div>}
          <Btn theme={theme} onClick={save}>{saving ? "Đang lưu..." : editing ? "Cập nhật" : "Lưu dịch vụ"}</Btn>
        </Modal>
      )}
    </div>
  );
}
