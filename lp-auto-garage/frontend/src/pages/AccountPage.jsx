import { useEffect, useRef, useState } from "react";
import { Camera, KeyRound, CheckCircle2 } from "lucide-react";
import Card from "../components/Card";
import Btn from "../components/Btn";
import Field from "../components/Field";
import Modal from "../components/Modal";
import { fetchMe, updateMe, changePassword as apiChangePassword, uploadAvatar } from "../api/auth";
import { assetUrl } from "../api/client";

export default function AccountPage({ theme }) {
  const [profile, setProfile] = useState({ fullName: "", username: "", email: "", phone: "", avatarUrl: "" });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [pwOpen, setPwOpen] = useState(false);
  const [pwForm, setPwForm] = useState({ current: "", next: "", confirm: "" });
  const [pwError, setPwError] = useState("");
  const [pwSaving, setPwSaving] = useState(false);
  const [savedMsg, setSavedMsg] = useState("");
  const [error, setError] = useState("");
  const fileInputRef = useRef(null);

  useEffect(() => {
    fetchMe()
      .then((u) => setProfile({
        fullName: u.full_name || "",
        username: u.username || "",
        email: u.email || "",
        phone: u.phone || "",
        avatarUrl: u.avatar_url || "",
      }))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  const saveProfile = async () => {
    setSaving(true);
    setError("");
    try {
      await updateMe({ fullName: profile.fullName, email: profile.email, phone: profile.phone });
      setSavedMsg("Đã cập nhật thông tin tài khoản.");
      setTimeout(() => setSavedMsg(""), 2500);
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  const onPickAvatar = () => fileInputRef.current?.click();

  const onAvatarSelected = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    setError("");
    try {
      const res = await uploadAvatar(file);
      setProfile((p) => ({ ...p, avatarUrl: res.avatarUrl }));
      setSavedMsg("Đã cập nhật ảnh đại diện.");
      setTimeout(() => setSavedMsg(""), 2500);
    } catch (err) {
      setError(err.message);
    } finally {
      setUploading(false);
      e.target.value = "";
    }
  };

  const changePassword = async () => {
    if (!pwForm.current || !pwForm.next) {
      setPwError("Vui lòng nhập đầy đủ mật khẩu hiện tại và mật khẩu mới.");
      return;
    }
    if (pwForm.next !== pwForm.confirm) {
      setPwError("Mật khẩu mới và xác nhận không khớp.");
      return;
    }
    setPwSaving(true);
    setPwError("");
    try {
      await apiChangePassword(pwForm.current, pwForm.next);
      setPwOpen(false);
      setPwForm({ current: "", next: "", confirm: "" });
      setSavedMsg("Đổi mật khẩu thành công.");
      setTimeout(() => setSavedMsg(""), 2500);
    } catch (err) {
      setPwError(err.message);
    } finally {
      setPwSaving(false);
    }
  };

  if (loading) return <div className="p-6 text-xs" style={{ color: theme.textMute }}>Đang tải thông tin tài khoản...</div>;

  const avatarSrc = assetUrl(profile.avatarUrl) || "https://i.pravatar.cc/90?img=12";

  return (
    <div className="p-6">
      <Card theme={theme} style={{ maxWidth: 480 }}>
        <div className="flex flex-col items-center mb-5">
          <div className="relative">
            <img src={avatarSrc} className="w-20 h-20 rounded-full object-cover" />
            <div style={{ background: theme.text }} className="absolute bottom-0 right-0 w-6 h-6 rounded-full flex items-center justify-center">
              <Camera size={12} color={theme.bg} />
            </div>
          </div>
          <input ref={fileInputRef} type="file" accept="image/*" className="hidden" onChange={onAvatarSelected} />
          <Btn theme={theme} variant="secondary" onClick={onPickAvatar}>{uploading ? "Đang tải lên..." : "Đổi ảnh"}</Btn>
        </div>
        <Field theme={theme} label="Họ và tên" value={profile.fullName} onChange={(e) => setProfile({ ...profile, fullName: e.target.value })} />
        <Field theme={theme} label="Tên đăng nhập" value={profile.username} disabled />
        <Field theme={theme} label="Email" value={profile.email} onChange={(e) => setProfile({ ...profile, email: e.target.value })} />
        <Field theme={theme} label="Số điện thoại" value={profile.phone} onChange={(e) => setProfile({ ...profile, phone: e.target.value })} />

        {error && <div className="text-xs mb-3" style={{ color: "#dc2626" }}>{error}</div>}
        {savedMsg && (
          <div className="flex items-center gap-2 text-xs mb-3" style={{ color: "#16a34a" }}>
            <CheckCircle2 size={14} /> {savedMsg}
          </div>
        )}

        <div className="flex gap-2 mt-2">
          <Btn theme={theme} variant="secondary" icon={KeyRound} onClick={() => setPwOpen(true)}>Đổi mật khẩu</Btn>
          <Btn theme={theme} onClick={saveProfile}>{saving ? "Đang lưu..." : "Cập nhật thông tin"}</Btn>
        </div>
      </Card>

      {pwOpen && (
        <Modal theme={theme} title="Đổi mật khẩu" onClose={() => setPwOpen(false)}>
          <Field theme={theme} label="Mật khẩu hiện tại" type="password" value={pwForm.current} onChange={(e) => setPwForm({ ...pwForm, current: e.target.value })} />
          <Field theme={theme} label="Mật khẩu mới" type="password" value={pwForm.next} onChange={(e) => setPwForm({ ...pwForm, next: e.target.value })} />
          <Field theme={theme} label="Xác nhận mật khẩu mới" type="password" value={pwForm.confirm} onChange={(e) => setPwForm({ ...pwForm, confirm: e.target.value })} />
          {pwError && <div className="text-[11px] mb-3" style={{ color: "#dc2626" }}>{pwError}</div>}
          <Btn theme={theme} onClick={changePassword}>{pwSaving ? "Đang xử lý..." : "Xác nhận đổi mật khẩu"}</Btn>
        </Modal>
      )}
    </div>
  );
}
