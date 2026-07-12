import { Moon, Sun } from "lucide-react";

export default function ThemeToggle({ theme, isDark, onToggle }) {
  return (
    <button
      onClick={onToggle}
      title={isDark ? "Chuyển sang chế độ sáng" : "Chuyển sang chế độ tối"}
      style={{ background: theme.hoverBg, border: `1px solid ${theme.cardBorder}`, color: theme.text }}
      className="w-9 h-9 rounded-lg flex items-center justify-center hover:opacity-80 transition shrink-0"
    >
      {isDark ? <Sun size={16} /> : <Moon size={16} />}
    </button>
  );
}
