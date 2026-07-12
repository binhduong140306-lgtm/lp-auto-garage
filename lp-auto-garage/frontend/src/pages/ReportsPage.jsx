import { useState } from "react";
import { BarChart3, Receipt, Users, Car } from "lucide-react";
import { BarChart, Bar, CartesianGrid, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from "recharts";
import Card from "../components/Card";
import StatCard from "../components/StatCard";
import Btn from "../components/Btn";
import Field from "../components/Field";
import { money } from "../data/mockData";
import { CHART_COLORS } from "../theme/brand";
import { getRevenueReport } from "../api/reports";

const REPORT_TYPES = ["Doanh thu", "Dịch vụ"];

export default function ReportsPage({ theme }) {
  const [start, setStart] = useState(() => new Date(Date.now() - 29 * 86400000).toISOString().slice(0, 10));
  const [end, setEnd] = useState(() => new Date().toISOString().slice(0, 10));
  const [type, setType] = useState("Doanh thu");
  const [report, setReport] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [searched, setSearched] = useState(false);

  const viewReport = async () => {
    setLoading(true);
    setError("");
    try {
      const res = await getRevenueReport(start, end);
      setReport(res);
      setSearched(true);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const byServiceChart = (report?.byService || []).map((s) => ({ name: s.name, value: Number(s.value) }));

  return (
    <div className="p-6 space-y-5">
      <Card theme={theme}>
        <div className="flex gap-3 items-end flex-wrap">
          <Field theme={theme} label="Ngày bắt đầu" type="date" value={start} onChange={(e) => setStart(e.target.value)} />
          <Field theme={theme} label="Ngày kết thúc" type="date" value={end} onChange={(e) => setEnd(e.target.value)} />
          <div className="mb-3">
            <label style={{ color: theme.textMute }} className="text-[11px] block mb-1">Loại báo cáo</label>
            <select
              value={type}
              onChange={(e) => setType(e.target.value)}
              className="rounded-lg px-3 py-2 text-sm outline-none border"
              style={{ background: theme.inputBg, borderColor: theme.inputBorder, color: theme.text }}
            >
              {REPORT_TYPES.map((t) => <option key={t}>{t}</option>)}
            </select>
          </div>
          <Btn theme={theme} onClick={viewReport}>{loading ? "Đang tải..." : "Xem báo cáo"}</Btn>
        </div>
        {error && <div className="text-[11px] mt-2" style={{ color: "#dc2626" }}>{error}</div>}
      </Card>

      {!searched && !loading && (
        <div className="text-xs" style={{ color: theme.textMute }}>Chọn khoảng ngày rồi bấm "Xem báo cáo" để tải số liệu thật từ database.</div>
      )}

      {report && (
        <>
          <div className="flex gap-4 flex-wrap">
            <StatCard theme={theme} icon={BarChart3} label="Doanh thu" value={money(report.totalRevenue)} color="#8b5cf6" />
            <StatCard theme={theme} icon={Receipt} label="Hóa đơn" value={report.invoiceCount} color="#06b6d4" />
            <StatCard theme={theme} icon={Users} label="Khách hàng mới" value={report.newCustomers} color="#f59e0b" />
            <StatCard theme={theme} icon={Car} label="Xe sửa chữa" value={report.vehiclesServiced} color="#10b981" />
          </div>
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
            <Card theme={theme} className="lg:col-span-2">
              <div style={{ color: theme.text }} className="text-sm font-medium mb-3">
                Doanh thu theo ngày ({start} → {end})
              </div>
              {report.byDay.length === 0 ? (
                <div className="text-xs py-10 text-center" style={{ color: theme.textMute }}>Không có dữ liệu trong khoảng ngày này.</div>
              ) : (
                <ResponsiveContainer width="100%" height={220}>
                  <BarChart data={report.byDay}>
                    <CartesianGrid stroke={theme.cardBorder} vertical={false} />
                    <XAxis dataKey="day" stroke={theme.textMute} fontSize={10} tickLine={false} axisLine={false} />
                    <YAxis stroke={theme.textMute} fontSize={11} tickLine={false} axisLine={false} />
                    <Tooltip contentStyle={{ background: theme.card, border: `1px solid ${theme.cardBorder}`, borderRadius: 8, fontSize: 12, color: theme.text }} />
                    <Bar dataKey="value" fill={CHART_COLORS[0]} radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              )}
            </Card>
            <Card theme={theme}>
              <div style={{ color: theme.text }} className="text-sm font-medium mb-3">Doanh thu theo dịch vụ</div>
              {byServiceChart.length === 0 ? (
                <div className="text-xs py-10 text-center" style={{ color: theme.textMute }}>Chưa có dữ liệu.</div>
              ) : (
                <>
                  <ResponsiveContainer width="100%" height={180}>
                    <PieChart>
                      <Pie
                        data={byServiceChart}
                        dataKey="value"
                        innerRadius={40}
                        outerRadius={65}
                        paddingAngle={3}
                        label={({ percent }) => `${Math.round(percent * 100)}%`}
                        labelLine={false}
                      >
                        {byServiceChart.map((s, i) => <Cell key={i} fill={CHART_COLORS[i % CHART_COLORS.length]} stroke="none" />)}
                      </Pie>
                      <Tooltip contentStyle={{ background: theme.card, border: `1px solid ${theme.cardBorder}`, borderRadius: 8, fontSize: 12, color: theme.text }} formatter={(v) => money(v)} />
                    </PieChart>
                  </ResponsiveContainer>
                  <div className="space-y-1 mt-2">
                    {byServiceChart.map((s, i) => (
                      <div key={s.name} className="flex items-center justify-between text-[11px]" style={{ color: theme.textDim }}>
                        <span className="flex items-center gap-1.5">
                          <span className="w-2 h-2 rounded-full" style={{ background: CHART_COLORS[i % CHART_COLORS.length] }} />
                          {s.name}
                        </span>
                        <span style={{ color: CHART_COLORS[i % CHART_COLORS.length], fontWeight: 600 }}>{money(s.value)}</span>
                      </div>
                    ))}
                  </div>
                </>
              )}
            </Card>
          </div>
        </>
      )}
    </div>
  );
}
