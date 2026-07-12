import { Search } from "lucide-react";

export default function SearchBox({ theme, value, onChange, placeholder }) {
  return (
    <div
      className="flex items-center gap-2 rounded-lg px-3 py-2 flex-1 border"
      style={{ background: theme.inputBg, borderColor: theme.inputBorder }}
    >
      <Search size={15} color={theme.textMute} />
      <input
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="bg-transparent outline-none text-sm w-full"
        style={{ color: theme.text }}
      />
    </div>
  );
}
