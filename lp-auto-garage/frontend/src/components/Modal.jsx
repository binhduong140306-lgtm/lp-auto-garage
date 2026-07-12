import { X } from "lucide-react";

export default function Modal({ theme, title, onClose, children }) {
  return (
    <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50" onClick={onClose}>
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-[420px] max-h-[85vh] overflow-y-auto lp-scroll rounded-xl border p-5"
        style={{ background: theme.card, borderColor: theme.cardBorder }}
      >
        <div className="flex items-center justify-between mb-4">
          <div style={{ color: theme.text, fontFamily: "'Sora',sans-serif" }} className="font-semibold text-sm">
            {title}
          </div>
          <button onClick={onClose} style={{ color: theme.textMute }}>
            <X size={16} />
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}
