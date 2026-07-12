export default function Card({ theme, children, className = "", style = {} }) {
  return (
    <div
      className={`rounded-xl border p-5 transition-colors ${className}`}
      style={{
        background: theme.card,
        borderColor: theme.cardBorder,
        boxShadow: theme.shadow,
        ...style,
      }}
    >
      {children}
    </div>
  );
}
