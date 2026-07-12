import ThemeToggle from "./ThemeToggle";

export default function TopBar({ theme, crumb, isDark, onToggleTheme }) {
  return (
    <div
      className="flex items-center justify-between px-7 py-4 border-b"
      style={{ borderColor: theme.navBorder, background: theme.navBg }}
    >
      <div>
        <div style={{ fontFamily: "'Sora',sans-serif", color: theme.text }} className="text-lg font-bold tracking-tight">
          {crumb.title}
        </div>
        <div style={{ color: theme.textMute }} className="text-xs">{crumb.path}</div>
      </div>
      <div className="flex items-center gap-3">
        <ThemeToggle theme={theme} isDark={isDark} onToggle={onToggleTheme} />
        <img
          src="https://i.pravatar.cc/40?img=12"
          className="w-9 h-9 rounded-full"
          style={{ boxShadow: `0 0 0 2px ${theme.navBg}, 0 0 0 3.5px ${theme.cardBorder}` }}
        />
        <div className="text-right">
          <div style={{ color: theme.text }} className="text-xs font-semibold">Admin</div>
          <div style={{ color: theme.textMute }} className="text-[11px]">Quản trị viên</div>
        </div>
      </div>
    </div>
  );
}
