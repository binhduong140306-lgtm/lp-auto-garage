import { useState } from "react";

export default function Field({ theme, label, type = "text", ...props }) {
  const [show, setShow] = useState(false);
  const isPassword = type === "password";

  return (
    <div className="mb-3">
      {label && (
        <label style={{ color: theme.textMute }} className="text-[11px] block mb-1">
          {label}
        </label>
      )}
      {/* Bọc input trong 1 khối relative RIÊNG (không bao label) để nút ẩn/hiện
          luôn canh giữa theo chiều dọc của ô input, không bị lệch/đè lên chữ label
          dù label dài hay ngắn. */}
      <div className="relative">
        <input
          {...props}
          type={isPassword ? (show ? "text" : "password") : type}
          className="w-full rounded-lg px-3 py-2 text-sm outline-none border"
          style={{ background: theme.inputBg, borderColor: theme.inputBorder, color: theme.text, paddingRight: isPassword ? 52 : undefined }}
        />
        {isPassword && (
          <button
            type="button"
            onClick={() => setShow((s) => !s)}
            style={{ color: theme.textMute }}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-[10.5px] font-medium hover:opacity-80"
          >
            {show ? "Ẩn" : "Hiện"}
          </button>
        )}
      </div>
    </div>
  );
}
