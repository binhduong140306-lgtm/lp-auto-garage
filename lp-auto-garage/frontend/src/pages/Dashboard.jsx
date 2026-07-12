import { useEffect, useState } from "react";
import { Users, Car, Receipt, BarChart3 } from "lucide-react";
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from "recharts";
import Card from "../components/Card";
import StatCard from "../components/StatCard";
import Table from "../components/Table";
import StatusTag from "../components/StatusTag";
import { revenue7d, serviceRatio, money } from "../data/mockData";
import { CHART_COLORS } from "../theme/brand";
import { listCustomers } from "../api/customers";
import { listVehicles } from "../api/vehicles";
import { listOrders } from "../api/orders";

const STATUS_LABEL = { cho_kiem_tra: "Chờ kiểm tra", dang_sua: "Đang sửa", hoan_thanh: "Hoàn thành" };

export default function Dashboard({ theme, onOpenInvoice }) {
  const [counts, setCounts] = useState({ customers: 0, vehicles: 0 });
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      listCustomers({ limit: 1 }),
      listVehicles({ limit: 1 }),
      listOrders({ limit: 5 }),
    ])
      .then(([c, v, o]) => {
        setCounts({ customers: c.total ?? 0, vehicles: v.total ?? 0 });
        setOrders(o.data || []);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="p-6 space-y-5">
      <div className="flex gap-4 flex-wrap">
        <StatCard theme={theme} icon={Users} label="Khách hàng" value={loading ? "…" : counts.customers} color="#8b5cf6" />
        <StatCard theme={theme} icon={Car} label="Tổng số xe" value={loading ? "…" : counts.vehicles} color="#06b6d4" />
        <StatCard theme={theme} icon={Receipt} label="Phiếu sửa chữa" value={loading ? "…" : orders.length} color="#f59e0b" />
        <StatCard theme={theme} icon={BarChart3} label="Doanh thu tháng (mẫu)" value={money(128450000)} color="#10b981" />
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <Card theme={theme} className="lg:col-span-2">
          <div style={{ color: theme.text }} className="text-sm font-medium mb-3">Doanh thu 7 ngày gần nhất</div>
          <ResponsiveContainer width="100%" height={200}>
            <LineChart data={revenue7d}>
              <XAxis dataKey="day" stroke={theme.textMute} fontSize={11} tickLine={false} axisLine={false} />
              <YAxis stroke={theme.textMute} fontSize={11} tickLine={false} axisLine={false} />
              <Tooltip contentStyle={{ background: theme.card, border: `1px solid ${theme.cardBorder}`, borderRadius: 8, fontSize: 12, color: theme.text }} />
              <Line type="monotone" dataKey="value" stroke={CHART_COLORS[0]} strokeWidth={2.5} dot={{ r: 3, fill: CHART_COLORS[0] }} />
            </LineChart>
          </ResponsiveContainer>
        </Card>
        <Card theme={theme}>
          <div style={{ color: theme.text }} className="text-sm font-medium mb-3">Tỉ lệ dịch vụ</div>
          <ResponsiveContainer width="100%" height={190}>
            <PieChart>
              <Pie
                data={serviceRatio}
                dataKey="value"
                innerRadius={45}
                outerRadius={70}
                paddingAngle={3}
                label={({ value }) => `${value}%`}
                labelLine={false}
              >
                {serviceRatio.map((s, i) => <Cell key={i} fill={CHART_COLORS[i % CHART_COLORS.length]} stroke="none" />)}
              </Pie>
              <Tooltip contentStyle={{ background: theme.card, border: `1px solid ${theme.cardBorder}`, borderRadius: 8, fontSize: 12, color: theme.text }} formatter={(v) => `${v}%`} />
            </PieChart>
          </ResponsiveContainer>
          <div className="space-y-1 mt-2">
            {serviceRatio.map((s, i) => (
              <div key={s.name} className="flex items-center justify-between text-[11px]" style={{ color: theme.textDim }}>
                <span className="flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full" style={{ background: CHART_COLORS[i % CHART_COLORS.length] }} />
                  {s.name}
                </span>
                <span style={{ color: CHART_COLORS[i % CHART_COLORS.length], fontWeight: 600 }}>{s.value}%</span>
              </div>
            ))}
          </div>
        </Card>
      </div>
      <Card theme={theme}>
        <div style={{ color: theme.text }} className="text-sm font-medium mb-3">Phiếu sửa chữa mới</div>
        {loading && <div className="text-xs py-4" style={{ color: theme.textMute }}>Đang tải...</div>}
        {!loading && (
          <Table theme={theme} headers={["Mã phiếu", "Khách hàng", "Xe", "Trạng thái", "Ngày tiếp nhận"]}>
            {orders.map((o) => (
              <tr
                key={o.id}
                className="border-b cursor-pointer hover:opacity-80"
                style={{ borderColor: theme.rowBorder }}
                onClick={() => onOpenInvoice(o.id)}
              >
                <td className="py-2 px-2" style={{ color: theme.textDim }}>{o.code}</td>
                <td className="py-2 px-2" style={{ color: theme.text }}>{o.customer_name}</td>
                <td className="py-2 px-2" style={{ color: theme.text }}>{o.plate}</td>
                <td className="py-2 px-2"><StatusTag status={STATUS_LABEL[o.status] || o.status} /></td>
                <td className="py-2 px-2" style={{ color: theme.textMute }}>
                  {o.received_at ? new Date(o.received_at).toLocaleDateString("vi-VN") : ""}
                </td>
              </tr>
            ))}
            {orders.length === 0 && (
              <tr><td colSpan={5} className="py-6 text-center text-xs" style={{ color: theme.textMute }}>Chưa có phiếu sửa chữa nào.</td></tr>
            )}
          </Table>
        )}
      </Card>
    </div>
  );
}
