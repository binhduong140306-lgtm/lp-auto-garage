export default function Btn({ theme, children, onClick, icon: Icon, variant = "primary", type = "button" }) {
  const style =
    variant === "primary"
      ? { background: theme.accentBg, color: theme.accentText }
      : { background: theme.secondaryBg, color: theme.secondaryText, border: `1px solid ${theme.secondaryBorder}` };
  return (
    <button
      type={type}
      onClick={onClick}
      style={style}
      className="flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold hover:opacity-85 transition whitespace-nowrap"
    >
      {Icon && <Icon size={14} />} {children}
    </button>
  );
}
