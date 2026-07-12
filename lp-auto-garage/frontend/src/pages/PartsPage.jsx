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
import { listParts, createPart, updatePart, deletePart } from "../api/parts";
import { money } from "../data/mockData";

export default function PartsPage({ theme }) {
  const { items, totalPages, page, setPage, search, setSearch, loading, error, reload } = usePagedApi(listParts);
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState({ name: "", stock: "", price: "" });
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState("");

  const openAdd = () => { setEditing(null); setForm({ name: "", stock: "", price: "" }); setFormError(""); setOpen(true); };
  const openEdit = (p) => { setEditing(p); setForm({ name: p.name, stock: p.stock, price: p.price }); setFormError(""); setOpen(true); };

  const save = async () => {
    if (!form.name || !form.price) {
      setFormError("Vui lòng nhập tên phụ tùng và giá bán.");
      return;
    }
    setSaving(true);
    setFormError("");
    try {
      const payload = { name: form.name, stock: Number(form.stock) || 0, price: Number(form.price) };
      if (editing) await updatePart(editing.id, payload);
      else await createPart(payload);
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
      await deletePart(id);
      reload();
    } catch (err) {
      alert(err.message);
    }
  };

  return (
    <div className="p-6">
      <Card theme={theme}>
        <div className="flex gap-3 mb-4">
          <SearchBox theme={theme} value={search} onChange={setSearch} placeholder="Tìm kiếm phụ tùng..." />
          <Btn theme={theme} icon={Plus} onClick={openAdd}>Thêm phụ tùng</Btn>
        </div>

        {loading && <div className="text-xs py-6 text-center" style={{ color: theme.textMute }}>Đang tải dữ liệu...</div>}
        {error && <div className="text-xs py-6 text-center" style={{ color: "#dc2626" }}>{error}</div>}

        {!loading && !error && (
          <>
            <Table theme={theme} headers={["Mã PT", "Tên phụ tùng", "Số lượng", "Giá bán", "Thao tác"]}>
              {items.map((p) => (
                <tr key={p.id} className="border-b" style={{ borderColor: theme.rowBorder }}>
                  <td className="py-2 px-2" style={{ color: theme.textDim }}>{p.code}</td>
                  <td className="py-2 px-2" style={{ color: theme.text }}>{p.name}</td>
                  <td className="py-2 px-2" style={{ color: theme.textMute }}>{p.stock}</td>
                  <td className="py-2 px-2" style={{ color: theme.textMute }}>{money(p.price)}</td>
                  <td className="py-2 px-2 flex gap-2">
                    <Pencil size={13} style={{ color: theme.textDim }} className="cursor-pointer" onClick={() => openEdit(p)} />
                    <Trash2 size={13} style={{ color: "#dc2626" }} className="cursor-pointer" onClick={() => remove(p.id)} />
                  </td>
                </tr>
              ))}
              {items.length === 0 && (
                <tr><td colSpan={5} className="py-6 text-center text-xs" style={{ color: theme.textMute }}>Chưa có phụ tùng nào.</td></tr>
              )}
            </Table>
            <Pagination theme={theme} page={page} totalPages={totalPages} onChange={setPage} />
          </>
        )}
      </Card>

      {open && (
        <Modal theme={theme} title={editing ? "Sửa phụ tùng" : "Thêm phụ tùng"} onClose={() => setOpen(false)}>
          <Field theme={theme} label="Tên phụ tùng" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
          <Field theme={theme} label="Số lượng tồn" value={form.stock} onChange={(e) => setForm({ ...form, stock: e.target.value })} />
          <Field theme={theme} label="Giá bán (đ)" value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} />
          {formError && <div className="text-[11px] mb-3" style={{ color: "#dc2626" }}>{formError}</div>}
          <Btn theme={theme} onClick={save}>{saving ? "Đang lưu..." : editing ? "Cập nhật" : "Lưu phụ tùng"}</Btn>
        </Modal>
      )}
    </div>
  );
}
