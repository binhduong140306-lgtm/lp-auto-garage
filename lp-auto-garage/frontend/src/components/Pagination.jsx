import { ChevronLeft, ChevronRight } from "lucide-react";

export default function Pagination({ theme, page, totalPages, onChange }) {
  if (totalPages <= 1) return null;
  const pages = Array.from({ length: totalPages }, (_, i) => i + 1);

  return (
    <div className="flex items-center justify-center gap-2 mt-4">
      <button
        onClick={() => onChange(Math.max(1, page - 1))}
        style={{ color: theme.textMute }}
        className="hover:opacity-70"
      >
        <ChevronLeft size={16} />
      </button>
      {pages.map((n) => (
        <button
          key={n}
          onClick={() => onChange(n)}
          style={
            page === n
              ? { background: theme.activeBg, color: theme.activeText }
              : { color: theme.textMute }
          }
          className="w-6 h-6 rounded text-[11px] hover:opacity-80 transition"
        >
          {n}
        </button>
      ))}
      <button
        onClick={() => onChange(Math.min(totalPages, page + 1))}
        style={{ color: theme.textMute }}
        className="hover:opacity-70"
      >
        <ChevronRight size={16} />
      </button>
    </div>
  );
}
