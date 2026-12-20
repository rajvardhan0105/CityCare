import { Area, AreaChart, CartesianGrid, Cell, Legend, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

const STATUS_COLORS = ["#0284c7", "#f59e0b", "#6366f1", "#10b981", "#e11d48"];

export function AnalyticsChart({ monthlyTrend, statusBreakdown }: { monthlyTrend: Array<{ month: string; submitted: number; resolved: number }>; statusBreakdown: Array<{ name: string; value: number }> }) {
  const hasTrend = monthlyTrend.some((m) => m.submitted > 0 || m.resolved > 0);
  const hasPie = statusBreakdown.some((s) => s.value > 0);
  return (
    <div className="grid gap-6 lg:grid-cols-3">
      <Card className="lg:col-span-2">
        <CardHeader><CardTitle>Monthly Submission vs Resolution Trend</CardTitle></CardHeader>
        <CardContent>
          {!hasTrend ? (
            <div className="flex h-72 items-center justify-center text-sm text-muted-foreground">Monthly trend will populate once complaints are submitted.</div>
          ) : (
            <div className="h-72 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={monthlyTrend} margin={{ top: 8, right: 12, left: -12, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                  <XAxis dataKey="month" tick={{ fontSize: 12, fill: "#475569" }} />
                  <YAxis allowDecimals={false} tick={{ fontSize: 12, fill: "#475569" }} />
                  <Tooltip /><Legend />
                  <Area type="monotone" dataKey="submitted" name="Submitted" stroke="#0284c7" fill="#bae6fd" strokeWidth={2} />
                  <Area type="monotone" dataKey="resolved" name="Resolved" stroke="#0f766e" fill="#99f6e4" strokeWidth={2} />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          )}
        </CardContent>
      </Card>
      <Card>
        <CardHeader><CardTitle>Status Distribution</CardTitle></CardHeader>
        <CardContent>
          {!hasPie ? (
            <div className="flex h-72 items-center justify-center text-sm text-muted-foreground">No status distribution data yet.</div>
          ) : (
            <div className="h-72 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={statusBreakdown.filter((s) => s.value > 0)} dataKey="value" nameKey="name" cx="50%" cy="50%" innerRadius={48} outerRadius={80} paddingAngle={3}>
                    {statusBreakdown.filter((s) => s.value > 0).map((entry, index) => <Cell key={entry.name} fill={STATUS_COLORS[index % STATUS_COLORS.length]} />)}
                  </Pie>
                  <Tooltip /><Legend />
                </PieChart>
              </ResponsiveContainer>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
