export default function Table({ theme, headers, children }) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-xs">
        <thead>
          <tr className="border-b" style={{ borderColor: theme.cardBorder }}>
            {headers.map((h) => (
              <th key={h} style={{ color: theme.textMute }} className="text-left font-medium py-2 px-2">
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>{children}</tbody>
      </table>
    </div>
  );
}
