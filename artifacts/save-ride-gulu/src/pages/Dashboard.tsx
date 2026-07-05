import { useGetDashboardSummary, useGetDashboardRecentActivity, useGetDashboardRequestBreakdown, useGetDashboardRevenue } from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Users, Bike, Route, Wallet, TrendingUp, UserPlus, Clock } from "lucide-react";
import { formatUGX, formatRelativeTime } from "@/lib/utils";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, Legend } from "recharts";
import { Badge } from "@/components/ui/badge";

const STATUS_COLORS = {
  active: "#16a34a",
  accepted: "#2563eb",
  done: "#94a3b8",
  cancelled: "#dc2626",
};

export default function Dashboard() {
  const { data: summary, isLoading: isLoadingSummary } = useGetDashboardSummary();
  const { data: activity, isLoading: isLoadingActivity } = useGetDashboardRecentActivity({ limit: 10 });
  const { data: breakdown, isLoading: isLoadingBreakdown } = useGetDashboardRequestBreakdown();
  const { data: revenue, isLoading: isLoadingRevenue } = useGetDashboardRevenue();

  const breakdownData = breakdown ? [
    { name: "Active", value: breakdown.active, color: STATUS_COLORS.active },
    { name: "Accepted", value: breakdown.accepted, color: STATUS_COLORS.accepted },
    { name: "Done", value: breakdown.done, color: STATUS_COLORS.done },
    { name: "Cancelled", value: breakdown.cancelled, color: STATUS_COLORS.cancelled },
  ] : [];

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-3xl font-bold tracking-tight text-foreground">Dashboard</h2>
        <p className="text-muted-foreground mt-1">Live overview of Save Ride Gulu operations.</p>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <MetricCard
          title="Total Users"
          value={summary?.totalUsers}
          icon={Users}
          isLoading={isLoadingSummary}
        />
        <MetricCard
          title="Total Bodas"
          value={summary?.totalBodas}
          icon={Bike}
          isLoading={isLoadingSummary}
          subtitle={`${summary?.onlineBodas || 0} online now`}
        />
        <MetricCard
          title="Active Requests"
          value={summary?.activeRequests}
          icon={Route}
          isLoading={isLoadingSummary}
          subtitle={`${summary?.totalRidesToday || 0} total today`}
        />
        <MetricCard
          title="Today's Revenue"
          value={summary?.totalRevenueTodayUgx}
          isCurrency
          icon={Wallet}
          isLoading={isLoadingSummary}
          highlight
        />
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-7">
        <Card className="col-span-4 border-slate-200">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-slate-800">
              <TrendingUp className="w-5 h-5 text-primary" />
              Revenue (Last 30 Days)
            </CardTitle>
          </CardHeader>
          <CardContent className="h-[300px]">
            {isLoadingRevenue ? (
              <Skeleton className="w-full h-full" />
            ) : revenue && revenue.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={revenue}>
                  <XAxis 
                    dataKey="date" 
                    tickFormatter={(val) => new Date(val).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                    fontSize={12}
                    tickLine={false}
                    axisLine={false}
                  />
                  <YAxis 
                    tickFormatter={(val) => `UGX ${val / 1000}k`}
                    fontSize={12}
                    tickLine={false}
                    axisLine={false}
                  />
                  <Tooltip 
                    cursor={{fill: '#f1f5f9'}}
                    formatter={(val: number) => [formatUGX(val), "Revenue"]}
                    labelFormatter={(val) => new Date(val).toLocaleDateString()}
                  />
                  <Bar dataKey="amountUgx" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="flex h-full items-center justify-center text-muted-foreground">
                No revenue data available
              </div>
            )}
          </CardContent>
        </Card>

        <Card className="col-span-3 border-slate-200">
          <CardHeader>
            <CardTitle className="text-slate-800">Request Breakdown</CardTitle>
          </CardHeader>
          <CardContent className="h-[300px]">
            {isLoadingBreakdown ? (
              <Skeleton className="w-full h-full rounded-full" />
            ) : breakdown ? (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={breakdownData}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={80}
                    paddingAngle={2}
                    dataKey="value"
                  >
                    {breakdownData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip formatter={(value: number) => [value, "Requests"]} />
                  <Legend verticalAlign="bottom" height={36} />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <div className="flex h-full items-center justify-center text-muted-foreground">
                No breakdown data available
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      <Card className="border-slate-200">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-slate-800">
            <Clock className="w-5 h-5 text-muted-foreground" />
            Recent Activity
          </CardTitle>
        </CardHeader>
        <CardContent>
          {isLoadingActivity ? (
            <div className="space-y-4">
              {[...Array(5)].map((_, i) => (
                <Skeleton key={i} className="h-12 w-full" />
              ))}
            </div>
          ) : activity && activity.length > 0 ? (
            <div className="space-y-4">
              {activity.map((item) => (
                <div key={item.id} className="flex items-start gap-4 pb-4 border-b last:border-0 last:pb-0">
                  <div className="mt-1 bg-slate-100 p-2 rounded-full">
                    {getActivityIcon(item.type)}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-slate-900">
                      {item.description}
                    </p>
                    <div className="flex items-center gap-2 mt-1 text-xs text-muted-foreground">
                      {item.actorName && (
                        <>
                          <span className="font-semibold">{item.actorName}</span>
                          <span>•</span>
                        </>
                      )}
                      <span>{formatRelativeTime(item.timestamp)}</span>
                    </div>
                  </div>
                  <Badge variant="outline" className="capitalize text-xs font-normal">
                    {item.type.replace('_', ' ')}
                  </Badge>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-6 text-muted-foreground">
              No recent activity found.
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

function MetricCard({ title, value, icon: Icon, isLoading, isCurrency, highlight, subtitle }: any) {
  return (
    <Card className={highlight ? "bg-primary text-primary-foreground border-primary" : "border-slate-200"}>
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle className="text-sm font-medium opacity-90">
          {title}
        </CardTitle>
        <Icon className="h-4 w-4 opacity-70" />
      </CardHeader>
      <CardContent>
        {isLoading ? (
          <Skeleton className={`h-8 w-24 mt-1 ${highlight ? 'bg-primary-foreground/20' : ''}`} />
        ) : (
          <div className="text-2xl font-bold font-mono tracking-tight mt-1">
            {isCurrency ? formatUGX(value) : value?.toLocaleString() ?? 0}
          </div>
        )}
        {subtitle && (
          <p className="text-xs opacity-70 mt-1">{subtitle}</p>
        )}
      </CardContent>
    </Card>
  );
}

function getActivityIcon(type: string) {
  switch (type) {
    case 'user_registered': return <UserPlus className="w-4 h-4 text-blue-600" />;
    case 'ride_completed': return <Route className="w-4 h-4 text-green-600" />;
    case 'ride_cancelled': return <Route className="w-4 h-4 text-red-600" />;
    case 'boda_online': return <Bike className="w-4 h-4 text-green-600" />;
    case 'payment': return <Wallet className="w-4 h-4 text-primary" />;
    case 'suspension': return <Users className="w-4 h-4 text-red-600" />;
    default: return <Clock className="w-4 h-4 text-slate-600" />;
  }
}
