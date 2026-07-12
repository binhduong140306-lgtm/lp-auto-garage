import { STATUS_COLORS } from "../theme/brand";

export default function StatusTag({ status }) {
  return (
    <span style={{ color: STATUS_COLORS[status] || "#a1a1aa" }} className="text-[11px] font-semibold">
      {status}
    </span>
  );
}
