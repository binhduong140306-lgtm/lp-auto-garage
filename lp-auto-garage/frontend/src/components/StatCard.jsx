import Card from "./Card";

export default function StatCard({ theme, icon: Icon, label, value, color }) {
  const iconColor = color || theme.text;
  return (
    <Card theme={theme} className="flex items-center gap-4 flex-1 hover:-translate-y-0.5 transition-transform">
      <div
        className="w-11 h-11 rounded-lg flex items-center justify-center shrink-0"
        style={
          color
            ? { background: color + "1c", border: `1px solid ${color}35` }
            : { background: theme.hoverBg, border: `1px solid ${theme.cardBorder}` }
        }
      >
        <Icon size={20} color={iconColor} />
      </div>
      <div>
        <div style={{ fontFamily: "'Sora',sans-serif", color: theme.text }} className="text-xl font-bold">
          {value}
        </div>
        <div style={{ color: theme.textMute }} className="text-xs">{label}</div>
      </div>
    </Card>
  );
}
