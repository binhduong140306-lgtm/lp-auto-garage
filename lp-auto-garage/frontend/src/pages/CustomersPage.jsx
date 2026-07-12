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
import { listCustomers, createCustomer, updateCustomer, deleteCustomer } from "../api/customers";

export default function CustomersPage({ theme }) {
  const { items, totalPages, page, setPage, search, setSearch, loading, error, reload } = usePagedApi(listCustomers);
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState(null); // null = đang thêm mới, có giá trị = đang sửa
  const [form, setForm] = useState({ name: "", phone: "", address: "" });
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState("");

  const openAdd = () => {
    setEditing(null);
    setForm({ name: "", phone: "", address: "" });
    setFormError("");
    setOpen(true);
  };

  const openEdit = (c) => {
    setEditing(c);
    setForm({ name: c.name, phone: c.phone, address: c.address || "" });
    setFormError("");
    setOpen(true);
  };

  const save = async () => {
    if (!form.name || !form.phone) {
      setFormError("Vui lòng nhập tên và số điện thoại.");
      return;
    }
    setSaving(true);
    setFormError("");
    try {
      if (editing) {
        await updateCustomer(editing.id, form);
      } else {
        await createCustomer(form);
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
      await deleteCustomer(id);
      reload();
    } catch (err) {
      alert(err.message);
    }
  };

  return (
    <div className="p-6">
      <Card theme={theme}>
        <div className="flex gap-3 mb-4">
          <SearchBox theme={theme} value={search} onChange={setSearch} placeholder="Tìm kiếm khách hàng..." />
          <Btn theme={theme} icon={Plus} onClick={openAdd}>Thêm khách hàng</Btn>
        </div>

        {loading && <div className="text-xs py-6 text-center" style={{ color: theme.textMute }}>Đang tải dữ liệu...</div>}
        {error && <div className="text-xs py-6 text-center" style={{ color: "#dc2626" }}>{error}</div>}

        {!loading && !error && (
          <>
            <Table theme={theme} headers={["Mã KH", "Họ tên", "Số điện thoại", "Địa chỉ", "Thao tác"]}>
              {items.map((c) => (
                <tr key={c.id} className="border-b" style={{ borderColor: theme.rowBorder }}>
                  <td className="py-2 px-2" style={{ color: theme.textDim }}>{c.code}</td>
                  <td className="py-2 px-2" style={{ color: theme.text }}>{c.name}</td>
                  <td className="py-2 px-2" style={{ color: theme.textMute }}>{c.phone}</td>
                  <td className="py-2 px-2" style={{ color: theme.textMute }}>{c.address}</td>
                  <td className="py-2 px-2 flex gap-2">
                    <Pencil size={13} style={{ color: theme.textDim }} className="cursor-pointer" onClick={() => openEdit(c)} />
                    <Trash2 size={13} style={{ color: "#dc2626" }} className="cursor-pointer" onClick={() => remove(c.id)} />
                  </td>
                </tr>
              ))}
              {items.length === 0 && (
                <tr>
                  <td colSpan={5} className="py-6 text-center text-xs" style={{ color: theme.textMute }}>
                    Chưa có khách hàng nào.
                  </td>
                </tr>
              )}
            </Table>
            <Pagination theme={theme} page={page} totalPages={totalPages} onChange={setPage} />
          </>
        )}
      </Card>

      {open && (
        <Modal theme={theme} title={editing ? "Sửa khách hàng" : "Thêm khách hàng"} onClose={() => setOpen(false)}>
          <Field theme={theme} label="Họ tên" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
          <Field theme={theme} label="Số điện thoại" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
          <Field theme={theme} label="Địa chỉ" value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} />
          {formError && <div className="text-[11px] mb-3" style={{ color: "#dc2626" }}>{formError}</div>}
          <Btn theme={theme} onClick={save}>{saving ? "Đang lưu..." : editing ? "Cập nhật" : "Lưu khách hàng"}</Btn>
        </Modal>
      )}
    </div>
  );
}
