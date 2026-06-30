import { useQuery } from '@tanstack/react-query';
import { reportsApi } from '@/api/reports.api';
import { useAuthStore } from '@/stores/auth.store';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { formatCurrency } from '@/lib/utils';
import { Users, TrendingUp, DollarSign, CheckSquare, ArrowUp, ArrowDown } from 'lucide-react';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, PieChart, Pie, Cell,
} from 'recharts';

const STAGE_COLORS: Record<string, string> = {
  LEAD: '#94a3b8', QUALIFIED: '#3b82f6', PROPOSAL: '#8b5cf6',
  NEGOTIATION: '#f59e0b', WON: '#22c55e', LOST: '#ef4444',
};

const STAGE_LABELS: Record<string, string> = {
  LEAD: 'Lead', QUALIFIED: 'Qualified', PROPOSAL: 'Proposal',
  NEGOTIATION: 'Negotiation', WON: 'Yutilgan', LOST: 'Yutqazilgan',
};

export function DashboardPage() {
  const user = useAuthStore((s) => s.user);

  const { data: stats, isLoading } = useQuery({
    queryKey: ['reports', 'dashboard'],
    queryFn: reportsApi.getDashboard,
  });

  const { data: pipeline } = useQuery({
    queryKey: ['reports', 'pipeline'],
    queryFn: reportsApi.getPipelineChart,
  });

  const { data: salesChart } = useQuery({
    queryKey: ['reports', 'sales'],
    queryFn: () => reportsApi.getSalesChart({ groupBy: 'month' }),
  });

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="h-28 rounded-xl bg-muted animate-pulse" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Welcome */}
      <div>
        <h1 className="text-xl font-semibold tracking-tight">
          Xush kelibsiz, {user?.fullName?.split(' ')[0]} 👋
        </h1>
        <p className="text-sm text-muted-foreground mt-0.5">
          {user?.isSuperAdmin ? 'Super Admin' : user?.roles?.[0]?.name}
          {user?.department ? ` · ${user.department}` : ''}
        </p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          title="Jami Mijozlar"
          value={stats?.customers?.total ?? 0}
          sub={`+${stats?.customers?.newThisMonth ?? 0} bu oy`}
          trend={stats?.customers?.growthPercent ?? 0}
          icon={<Users className="h-4 w-4" />}
          iconColor="text-blue-500 bg-blue-50 dark:bg-blue-950/50"
        />
        <StatCard
          title="Faol Bitimlar"
          value={stats?.deals?.active ?? 0}
          sub={`${stats?.deals?.conversionRate ?? 0}% konversiya`}
          icon={<TrendingUp className="h-4 w-4" />}
          iconColor="text-violet-500 bg-violet-50 dark:bg-violet-950/50"
        />
        <StatCard
          title="Bu Oy Daromad"
          value={formatCurrency(stats?.revenue?.thisMonth ?? 0)}
          sub={`Jami: ${formatCurrency(stats?.revenue?.total ?? 0)}`}
          icon={<DollarSign className="h-4 w-4" />}
          iconColor="text-emerald-500 bg-emerald-50 dark:bg-emerald-950/50"
        />
        <StatCard
          title="Vazifalar"
          value={stats?.tasks?.total ?? 0}
          sub={`${stats?.tasks?.completionRate ?? 0}% bajarilgan`}
          icon={<CheckSquare className="h-4 w-4" />}
          iconColor="text-orange-500 bg-orange-50 dark:bg-orange-950/50"
        />
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <Card className="lg:col-span-2 border-border/60">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Oylik Savdo</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={220}>
              <BarChart data={salesChart ?? []} barSize={28}>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" vertical={false} />
                <XAxis dataKey="label" tick={{ fontSize: 11, fill: 'hsl(var(--muted-foreground))' }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 11, fill: 'hsl(var(--muted-foreground))' }} axisLine={false} tickLine={false} />
                <Tooltip
                  formatter={(v: number) => [formatCurrency(v), 'Daromad']}
                  contentStyle={{
                    background: 'hsl(var(--card))',
                    border: '1px solid hsl(var(--border))',
                    borderRadius: '8px',
                    fontSize: '12px',
                  }}
                />
                <Bar dataKey="revenue" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card className="border-border/60">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Savdo jarayoni</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={220}>
              <PieChart>
                <Pie
                  data={(pipeline ?? []).filter((p: any) => p.count > 0)}
                  dataKey="count"
                  nameKey="stage"
                  cx="50%" cy="50%"
                  innerRadius={55}
                  outerRadius={80}
                  paddingAngle={2}
                >
                  {(pipeline ?? []).map((entry: any) => (
                    <Cell key={entry.stage} fill={STAGE_COLORS[entry.stage] ?? '#94a3b8'} />
                  ))}
                </Pie>
                <Tooltip
                  formatter={(_: any, name: string) => [_, STAGE_LABELS[name] ?? name]}
                  contentStyle={{
                    background: 'hsl(var(--card))',
                    border: '1px solid hsl(var(--border))',
                    borderRadius: '8px',
                    fontSize: '12px',
                  }}
                />
              </PieChart>
            </ResponsiveContainer>
            {/* Legend */}
            <div className="grid grid-cols-2 gap-1 mt-2">
              {(pipeline ?? []).filter((p: any) => p.count > 0).map((p: any) => (
                <div key={p.stage} className="flex items-center gap-1.5">
                  <div className="w-2 h-2 rounded-full shrink-0" style={{ background: STAGE_COLORS[p.stage] }} />
                  <span className="text-xs text-muted-foreground truncate">{STAGE_LABELS[p.stage] ?? p.stage}</span>
                  <span className="text-xs font-medium ml-auto">{p.count}</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Top Employees */}
      {stats?.topEmployees?.length > 0 && (
        <Card className="border-border/60">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Eng Yaxshi Xodimlar</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {stats.topEmployees.map((emp: any, i: number) => (
                <div key={i} className="flex items-center justify-between py-2 border-b border-border/50 last:border-0">
                  <div className="flex items-center gap-3">
                    <span className="text-xs font-semibold text-muted-foreground w-4">{i + 1}</span>
                    <div className="w-7 h-7 rounded-full bg-primary/10 flex items-center justify-center text-primary text-xs font-semibold">
                      {emp.user?.fullName?.charAt(0)}
                    </div>
                    <span className="text-sm font-medium">{emp.user?.fullName}</span>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-semibold">{formatCurrency(emp.revenue)}</p>
                    <p className="text-xs text-muted-foreground">{emp.dealsWon} ta bitim</p>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}

function StatCard({ title, value, sub, trend, icon, iconColor }: {
  title: string;
  value: string | number;
  sub?: string;
  trend?: number;
  icon: React.ReactNode;
  iconColor: string;
}) {
  return (
    <Card className="border-border/60 hover:shadow-sm transition-shadow duration-200">
      <CardContent className="p-5">
        <div className="flex items-center justify-between mb-3">
          <div className={`p-2 rounded-lg ${iconColor}`}>{icon}</div>
          {trend !== undefined && trend !== 0 && (
            <div className={`flex items-center gap-0.5 text-xs font-medium ${trend >= 0 ? 'text-emerald-600' : 'text-red-500'}`}>
              {trend >= 0 ? <ArrowUp className="h-3 w-3" /> : <ArrowDown className="h-3 w-3" />}
              {Math.abs(trend)}%
            </div>
          )}
        </div>
        <p className="text-2xl font-semibold tracking-tight">{value}</p>
        <p className="text-xs text-muted-foreground mt-1">{title}</p>
        {sub && <p className="text-xs text-muted-foreground/60 mt-0.5">{sub}</p>}
      </CardContent>
    </Card>
  );
}
