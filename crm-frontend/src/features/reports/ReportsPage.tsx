import { useQuery } from '@tanstack/react-query';
import { reportsApi } from '@/api/reports.api';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { formatCurrency } from '@/lib/utils';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  LineChart, Line, PieChart, Pie, Cell, Legend,
} from 'recharts';

const COLORS = ['#64748b','#3b82f6','#8b5cf6','#f59e0b','#22c55e','#ef4444'];
const STAGE_LABELS: Record<string, string> = {
  LEAD:'Lead', QUALIFIED:'Qualified', PROPOSAL:'Proposal',
  NEGOTIATION:'Negotiation', WON:'Won', LOST:'Lost',
};

export function ReportsPage() {
  const { data: stats } = useQuery({ queryKey: ['reports','dashboard'], queryFn: reportsApi.getDashboard });
  const { data: sales } = useQuery({ queryKey: ['reports','sales'], queryFn: () => reportsApi.getSalesChart({ groupBy: 'month' }) });
  const { data: pipeline } = useQuery({ queryKey: ['reports','pipeline'], queryFn: reportsApi.getPipelineChart });

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Hisobotlar</h1>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: 'Jami Mijozlar', value: stats?.customers?.total ?? 0 },
          { label: 'Konversiya', value: `${stats?.deals?.conversionRate ?? 0}%` },
          { label: 'Jami Daromad', value: formatCurrency(stats?.revenue?.total ?? 0) },
          { label: 'Vazifalar %', value: `${stats?.tasks?.completionRate ?? 0}%` },
        ].map((kpi) => (
          <Card key={kpi.label}>
            <CardContent className="pt-6">
              <p className="text-2xl font-bold">{kpi.value}</p>
              <p className="text-xs text-muted-foreground mt-1">{kpi.label}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Sales Line Chart */}
        <Card>
          <CardHeader><CardTitle className="text-base">Oylik Savdo Tendensiyasi</CardTitle></CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={250}>
              <LineChart data={sales ?? []}>
                <CartesianGrid strokeDasharray="3 3" className="stroke-border" />
                <XAxis dataKey="label" tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 11 }} />
                <Tooltip formatter={(v: number) => formatCurrency(v)} />
                <Line type="monotone" dataKey="revenue" stroke="hsl(var(--primary))" strokeWidth={2} dot={false} />
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Pipeline Pie */}
        <Card>
          <CardHeader><CardTitle className="text-base">Pipeline Taqsimoti</CardTitle></CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={250}>
              <PieChart>
                <Pie
                  data={(pipeline ?? []).filter((p: any) => p.count > 0)}
                  dataKey="count"
                  nameKey="stage"
                  cx="50%" cy="50%"
                  outerRadius={80}
                >
                  {(pipeline ?? []).map((_: any, i: number) => (
                    <Cell key={i} fill={COLORS[i % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip formatter={(_: any, name: string) => [_, STAGE_LABELS[name] ?? name]} />
                <Legend formatter={(v) => STAGE_LABELS[v] ?? v} />
              </PieChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Sales Bar */}
        <Card className="lg:col-span-2">
          <CardHeader><CardTitle className="text-base">Oylik Bitimlar Soni</CardTitle></CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={200}>
              <BarChart data={sales ?? []}>
                <CartesianGrid strokeDasharray="3 3" className="stroke-border" />
                <XAxis dataKey="label" tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 11 }} />
                <Tooltip />
                <Bar dataKey="count" fill="hsl(var(--primary))" radius={[4,4,0,0]} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
