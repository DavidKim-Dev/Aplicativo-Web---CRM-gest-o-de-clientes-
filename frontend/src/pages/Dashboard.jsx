import { useEffect, useState } from "react";
import { api, formatApiError, formatCurrencyBRL } from "@/lib/api";
import { toast } from "sonner";
import { DASH } from "@/constants/testIds";
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  BarChart,
  Bar,
  CartesianGrid,
} from "recharts";
import {
  Users,
  Wallet,
  Trophy,
  Percent,
  ArrowUpRight,
  CalendarClock,
} from "lucide-react";

const STAGE_LABELS = {
  lead: "Lead",
  qualified: "Qualificado",
  proposal: "Proposta",
  negotiation: "Negociação",
  won: "Ganhos",
  lost: "Perdidos",
};

function Metric({ label, value, hint, icon: Icon, testId }) {
  return (
    <div
      data-testid={testId}
      className="bg-white border border-zinc-200 rounded-lg p-6 hover:border-zinc-300 transition-colors"
    >
      <div className="flex items-start justify-between">
        <div>
          <p className="text-[11px] uppercase tracking-[0.14em] text-zinc-500">
            {label}
          </p>
          <p className="mt-3 font-heading text-3xl font-semibold tracking-tight text-zinc-950">
            {value}
          </p>
          {hint && <p className="mt-1 text-xs text-zinc-500">{hint}</p>}
        </div>
        <div className="h-9 w-9 rounded-md bg-zinc-950 text-white grid place-items-center">
          <Icon className="h-4 w-4" />
        </div>
      </div>
    </div>
  );
}

export default function Dashboard() {
  const [data, setData] = useState(null);

  useEffect(() => {
    api
      .get("/dashboard/metrics")
      .then((r) => setData(r.data))
      .catch((e) => toast.error(formatApiError(e)));
  }, []);

  if (!data) {
    return (
      <div className="text-sm text-zinc-500 tracking-widest uppercase">
        Carregando métricas…
      </div>
    );
  }

  const stageBars = Object.keys(STAGE_LABELS).map((s) => ({
    stage: STAGE_LABELS[s],
    count: data.stages_count[s] || 0,
  }));

  return (
    <div data-testid={DASH.root} className="space-y-10">
      <div className="flex items-end justify-between">
        <div>
          <p className="text-[11px] uppercase tracking-[0.2em] text-zinc-500">
            Panorama
          </p>
          <h1 className="mt-1 font-heading text-4xl sm:text-5xl font-semibold tracking-tight">
            Dashboard
          </h1>
        </div>
        <p className="text-sm text-zinc-500 hidden sm:block">
          Uma visão silenciosa da sua operação.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 stagger-fade">
        <Metric
          label="Clientes"
          value={data.total_clients}
          hint={`${data.active_clients} ativos`}
          icon={Users}
          testId={DASH.metricClients}
        />
        <Metric
          label="Pipeline aberto"
          value={formatCurrencyBRL(data.pipeline_value)}
          hint={`${data.open_deals_count} negócios em andamento`}
          icon={Wallet}
          testId={DASH.metricPipeline}
        />
        <Metric
          label="Ganhos"
          value={formatCurrencyBRL(data.won_value)}
          hint="Negócios fechados"
          icon={Trophy}
          testId={DASH.metricWon}
        />
        <Metric
          label="Conversão"
          value={`${data.conversion_rate}%`}
          hint="Ganhos vs. fechados"
          icon={Percent}
          testId={DASH.metricConversion}
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Revenue */}
        <div className="lg:col-span-2 bg-white border border-zinc-200 rounded-lg p-6">
          <div className="flex items-center justify-between mb-6">
            <div>
              <p className="text-[11px] uppercase tracking-[0.14em] text-zinc-500">
                Receita
              </p>
              <h3 className="font-heading text-xl font-medium tracking-tight">
                Últimos 6 meses
              </h3>
            </div>
            <ArrowUpRight className="h-4 w-4 text-zinc-400" />
          </div>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={data.revenue_series}>
                <defs>
                  <linearGradient id="rev" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#09090b" stopOpacity={0.35} />
                    <stop offset="95%" stopColor="#09090b" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid stroke="#f4f4f5" vertical={false} />
                <XAxis
                  dataKey="month"
                  stroke="#a1a1aa"
                  fontSize={11}
                  tickLine={false}
                  axisLine={false}
                />
                <YAxis
                  stroke="#a1a1aa"
                  fontSize={11}
                  tickLine={false}
                  axisLine={false}
                  tickFormatter={(v) => `R$${Math.round(v / 1000)}k`}
                />
                <Tooltip
                  contentStyle={{
                    border: "1px solid #e4e4e7",
                    borderRadius: 8,
                    fontSize: 12,
                  }}
                  formatter={(v) => formatCurrencyBRL(v)}
                />
                <Area
                  type="monotone"
                  dataKey="value"
                  stroke="#09090b"
                  strokeWidth={2}
                  fill="url(#rev)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Pipeline distribution */}
        <div className="bg-white border border-zinc-200 rounded-lg p-6">
          <div className="mb-6">
            <p className="text-[11px] uppercase tracking-[0.14em] text-zinc-500">
              Distribuição
            </p>
            <h3 className="font-heading text-xl font-medium tracking-tight">
              Pipeline por estágio
            </h3>
          </div>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={stageBars} layout="vertical" margin={{ left: 10 }}>
                <XAxis type="number" hide />
                <YAxis
                  dataKey="stage"
                  type="category"
                  stroke="#71717a"
                  fontSize={11}
                  tickLine={false}
                  axisLine={false}
                  width={80}
                />
                <Tooltip
                  contentStyle={{
                    border: "1px solid #e4e4e7",
                    borderRadius: 8,
                    fontSize: 12,
                  }}
                />
                <Bar
                  dataKey="count"
                  fill="#09090b"
                  radius={[0, 4, 4, 0]}
                  barSize={14}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Upcoming tasks */}
      <div className="bg-white border border-zinc-200 rounded-lg p-6">
        <div className="flex items-center justify-between mb-4">
          <div>
            <p className="text-[11px] uppercase tracking-[0.14em] text-zinc-500">
              Agenda
            </p>
            <h3 className="font-heading text-xl font-medium tracking-tight">
              Próximas tarefas
            </h3>
          </div>
          <CalendarClock className="h-4 w-4 text-zinc-400" />
        </div>
        {data.upcoming_tasks.length === 0 ? (
          <p className="text-sm text-zinc-500 py-6 text-center">
            Nenhuma tarefa pendente. Aproveite a calma.
          </p>
        ) : (
          <ul className="divide-y divide-zinc-100">
            {data.upcoming_tasks.map((t) => (
              <li
                key={t.id}
                className="py-3 flex items-center justify-between text-sm"
              >
                <div>
                  <p className="text-zinc-950 font-medium">{t.title}</p>
                  <p className="text-xs text-zinc-500">
                    {t.client_name || "Sem cliente"} ·{" "}
                    {t.due_date ? new Date(t.due_date).toLocaleDateString("pt-BR") : "sem data"}
                  </p>
                </div>
                <span
                  className={`text-[10px] uppercase tracking-[0.14em] px-2 py-1 rounded-full border ${
                    t.priority === "high"
                      ? "border-red-200 text-red-600 bg-red-50"
                      : t.priority === "low"
                      ? "border-zinc-200 text-zinc-500"
                      : "border-amber-200 text-amber-700 bg-amber-50"
                  }`}
                >
                  {t.priority}
                </span>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
