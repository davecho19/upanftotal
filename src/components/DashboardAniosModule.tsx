import React, { useMemo, useState } from "react";
import {
  ResponsiveContainer,
  ComposedChart,
  BarChart,
  Bar,
  Line,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ReferenceLine,
  Cell,
  Legend,
} from "recharts";
import {
  TrendingUp,
  Award,
  Layers,
  BarChart3,
  ArrowUpRight,
  CheckCircle2,
  Calendar,
  AlertCircle,
  FileCheck2,
  Sparkles,
  Filter,
} from "lucide-react";
import { VENTAS_ANIOS_DATA, PlanBreakdownItem } from "../ventasAniosData";

type MetricMode = "revenue" | "base" | "count";
type PlanSort = "revenue" | "count";
type PlanFilter2026 = "all" | "nuevo_2026" | "apr_dec";

// Exact color identity requested by user: 2025 = Amarillo, 2026 = Naranja
const COLOR_2025_BAR = "#FACC15"; // Yellow 400 (vibrant fill)
const COLOR_2025_LINE = "#CA8A04"; // Yellow 600 (crisp readable growth line)
const COLOR_2025_TEXT = "#A16207"; // Yellow 700 (WCAG contrast on white)
const COLOR_2026_BAR = "#F97316"; // Orange 500 (vibrant fill)
const COLOR_2026_LINE = "#C2410C"; // Orange 700 (crisp readable growth line)
const COLOR_2026_LIGHT = "#FDBA74"; // Orange 300 (partial month accent)
const COLOR_GROWTH_ACCENT = "#0B2545"; // Deep Navy for secondary % line

const fmtMoney = (val: number) =>
  "$" +
  val.toLocaleString("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });

const fmtCompactMoney = (val: number) => {
  if (Math.abs(val) >= 1000) {
    return `$${(val / 1000).toFixed(1)}k`;
  }
  return `$${val.toFixed(0)}`;
};

const fmtInt = (val: number) => val.toLocaleString("en-US");

const fmtPct = (val: number) => `${val > 0 ? "+" : ""}${val.toFixed(1)}%`;

const truncateLabel = (txt: string, max = 26) =>
  txt.length > max ? txt.slice(0, max - 1) + "…" : txt;

export default function DashboardAniosModule() {
  const data = VENTAS_ANIOS_DATA;

  const [metricMode, setMetricMode] = useState<MetricMode>("revenue");
  const [selectedMonth, setSelectedMonth] = useState<number>(0); // 0 = Año Completo, 1..12 = mes
  const [planSort, setPlanSort] = useState<PlanSort>("revenue");
  const [planFilter2026, setPlanFilter2026] = useState<PlanFilter2026>("all");
  const [omittedYearView, setOmittedYearView] = useState<"2026" | "2025">("2026");

  const metricLabel =
    metricMode === "revenue"
      ? "Total Facturado Planes (c/IVA 15%)"
      : metricMode === "base"
      ? "Base Imponible Planes (sin IVA)"
      : "Cantidad de Ventas de Planes";

  const formatMetric = (val: number) =>
    metricMode === "count" ? `${fmtInt(val)} ventas` : fmtMoney(val);

  const formatAxisMetric = (val: number) =>
    metricMode === "count" ? fmtInt(val) : fmtCompactMoney(val);

  // Main KPI values according to active metricMode (Solo Planes)
  const kpiSummary = useMemo(() => {
    if (metricMode === "base") {
      const v25 = data.summary2025.plansBase;
      const v26 = data.summary2026.plansBase;
      const ytd25 = data.comparableYtdDec14.y2025.base;
      const ytd26 = data.comparableYtdDec14.y2026.base;
      const jn25 = data.comparableJanNov.y2025.base;
      const jn26 = data.comparableJanNov.y2026.base;
      return {
        v25,
        v26,
        diffFull: v26 - v25,
        pctFull: ((v26 - v25) / v25) * 100,
        ytd25,
        ytd26,
        diffYtd: ytd26 - ytd25,
        pctYtd: ((ytd26 - ytd25) / ytd25) * 100,
        jn25,
        jn26,
        diffJn: jn26 - jn25,
        pctJn: ((jn26 - jn25) / jn25) * 100,
        new26: data.summary2026.newPlansBase,
        legacy26: data.summary2026.legacyPlansBase,
      };
    }
    if (metricMode === "count") {
      const v25 = data.summary2025.plansCount;
      const v26 = data.summary2026.plansCount;
      const ytd25 = data.comparableYtdDec14.y2025.count;
      const ytd26 = data.comparableYtdDec14.y2026.count;
      const jn25 = data.comparableJanNov.y2025.count;
      const jn26 = data.comparableJanNov.y2026.count;
      return {
        v25,
        v26,
        diffFull: v26 - v25,
        pctFull: ((v26 - v25) / v25) * 100,
        ytd25,
        ytd26,
        diffYtd: ytd26 - ytd25,
        pctYtd: ((ytd26 - ytd25) / ytd25) * 100,
        jn25,
        jn26,
        diffJn: jn26 - jn25,
        pctJn: ((jn26 - jn25) / jn25) * 100,
        new26: data.summary2026.newPlansCount,
        legacy26: data.summary2026.legacyPlansCount,
      };
    }
    // revenue (c/IVA 15%)
    const v25 = data.summary2025.plansRevenue;
    const v26 = data.summary2026.plansRevenue;
    const ytd25 = data.comparableYtdDec14.y2025.revenue;
    const ytd26 = data.comparableYtdDec14.y2026.revenue;
    const jn25 = data.comparableJanNov.y2025.revenue;
    const jn26 = data.comparableJanNov.y2026.revenue;
    return {
      v25,
      v26,
      diffFull: v26 - v25,
      pctFull: ((v26 - v25) / v25) * 100,
      ytd25,
      ytd26,
      diffYtd: ytd26 - ytd25,
      pctYtd: ((ytd26 - ytd25) / ytd25) * 100,
      jn25,
      jn26,
      diffJn: jn26 - jn25,
      pctJn: ((jn26 - jn25) / jn25) * 100,
      new26: data.summary2026.newPlansRevenue,
      legacy26: data.summary2026.legacyPlansRevenue,
    };
  }, [data, metricMode]);

  // Monthly statistical chart series (Solo Planes + Growth Lines)
  const monthlyChartData = useMemo(() => {
    let cumCount25 = 0;
    let cumCount26 = 0;
    return data.monthly.map((m) => {
      cumCount25 += m.count2025;
      cumCount26 += m.count2026;
      const v2025 =
        metricMode === "revenue"
          ? m.rev2025
          : metricMode === "base"
          ? m.base2025
          : m.count2025;
      const v2026 =
        metricMode === "revenue"
          ? m.rev2026
          : metricMode === "base"
          ? m.base2026
          : m.count2026;
      const legacy2026 =
        metricMode === "revenue"
          ? m.legacy2026Rev
          : metricMode === "base"
          ? m.legacy2026Base
          : m.legacy2026Count;
      const new2026 =
        metricMode === "revenue"
          ? m.new2026Rev
          : metricMode === "base"
          ? m.new2026Base
          : m.new2026Count;
      const newSharePct =
        v2026 > 0 ? Number(((new2026 / v2026) * 100).toFixed(1)) : 0;
      const diff = v2026 - v2025;
      const pct = v2025 > 0 ? Number(((diff / v2025) * 100).toFixed(1)) : 0;
      const cum2025 =
        metricMode === "revenue"
          ? m.cumRev2025
          : metricMode === "base"
          ? m.cumBase2025
          : cumCount25;
      const cum2026 =
        metricMode === "revenue"
          ? m.cumRev2026
          : metricMode === "base"
          ? m.cumBase2026
          : cumCount26;

      return {
        month: m.month,
        shortLabel: m.partial2026 ? `${m.shortLabel}*` : m.shortLabel,
        label: m.label,
        partial2026: m.partial2026,
        v2025,
        v2026,
        legacy2026,
        new2026,
        newSharePct,
        diff,
        pct,
        cum2025,
        cum2026,
      };
    });
  }, [data.monthly, metricMode]);

  // Closed months (Ene–Nov) YoY growth line chart data (excludes partial Dec for clean YoY %)
  const closedMonthsGrowthData = useMemo(
    () => monthlyChartData.filter((m) => !m.partial2026),
    [monthlyChartData]
  );

  // Top-selling plans: 2025 vs 2026 side-by-side (accounting for distinct 2025 catalog vs new 2026 plans from Apr/May 2026)
  const planRankings = useMemo(() => {
    const raw25: PlanBreakdownItem[] =
      selectedMonth === 0
        ? data.annualPlans2025
        : data.monthly[selectedMonth - 1]?.plans2025 || [];

    let raw26: PlanBreakdownItem[] = [];
    if (selectedMonth > 0) {
      const mPlans = data.monthly[selectedMonth - 1]?.plans2026 || [];
      raw26 =
        planFilter2026 === "nuevo_2026"
          ? mPlans.filter((p) => p.era === "nuevo_2026")
          : mPlans;
    } else if (planFilter2026 === "nuevo_2026") {
      raw26 = data.newPlans2026Only;
    } else if (planFilter2026 === "apr_dec") {
      raw26 = data.aprDecPlans2026;
    } else {
      raw26 = data.annualPlans2026;
    }

    const valOf = (p: PlanBreakdownItem) =>
      planSort === "count"
        ? p.count
        : metricMode === "base"
        ? p.base
        : p.revenue;

    const total25 = raw25.reduce((s, p) => s + valOf(p), 0);
    const total26 = raw26.reduce((s, p) => s + valOf(p), 0);

    const sortFn = (a: PlanBreakdownItem, b: PlanBreakdownItem) =>
      valOf(b) - valOf(a) || b.revenue - a.revenue;

    const top25 = [...raw25]
      .sort(sortFn)
      .slice(0, 10)
      .map((p) => ({
        ...p,
        shortPlan: truncateLabel(p.plan, 27),
        value: valOf(p),
        sharePct: total25 > 0 ? Number(((valOf(p) / total25) * 100).toFixed(1)) : 0,
      }));

    const top26 = [...raw26]
      .sort(sortFn)
      .slice(0, 10)
      .map((p) => ({
        ...p,
        shortPlan: truncateLabel(p.plan, 27),
        value: valOf(p),
        sharePct: total26 > 0 ? Number(((valOf(p) / total26) * 100).toFixed(1)) : 0,
      }));

    return { top25, top26, total25, total26 };
  }, [data, selectedMonth, planSort, planFilter2026, metricMode]);

  // Top-selling headline highlights (2025 vs 2026 Total vs 2026 Nuevos Planes)
  const topHeadlineStats = useMemo(() => {
    const sortRev = (arr: PlanBreakdownItem[]) =>
      [...arr].sort((a, b) => b.revenue - a.revenue)[0] ?? null;
    const sortCnt = (arr: PlanBreakdownItem[]) =>
      [...arr].sort((a, b) => b.count - a.count)[0] ?? null;

    return {
      top25Rev: sortRev(data.annualPlans2025),
      top25Cnt: sortCnt(data.annualPlans2025),
      top26Rev: sortRev(data.annualPlans2026),
      top26Cnt: sortCnt(data.annualPlans2026),
      topNew26Rev: sortRev(data.newPlans2026Only),
      topNew26Cnt: sortCnt(data.newPlans2026Only),
    };
  }, [data]);

  // Dec 2025 Forensic Chart Data
  const dec2025ChartData = useMemo(() => {
    return data.dec2025Audit.drivers.map((d) => ({
      ...d,
      shortLabel: truncateLabel(d.label, 34),
      value: metricMode === "base" ? d.base : d.revenue,
    }));
  }, [data.dec2025Audit.drivers, metricMode]);

  // Weekday & Day-of-Month Solo Planes data
  const weekdayChartData = useMemo(() => {
    return data.weekdayStats.map((w) => ({
      ...w,
      v2025:
        metricMode === "revenue"
          ? w.rev2025
          : metricMode === "base"
          ? w.base2025
          : w.count2025,
      v2026:
        metricMode === "revenue"
          ? w.rev2026
          : metricMode === "base"
          ? w.base2026
          : w.count2026,
    }));
  }, [data.weekdayStats, metricMode]);

  const domChartData = useMemo(() => {
    return data.dayOfMonthStats.map((d) => ({
      ...d,
      v2025:
        metricMode === "revenue"
          ? d.rev2025
          : metricMode === "base"
          ? d.base2025
          : d.count2025,
      v2026:
        metricMode === "revenue"
          ? d.rev2026
          : metricMode === "base"
          ? d.base2026
          : d.count2026,
    }));
  }, [data.dayOfMonthStats, metricMode]);

  // Omitted billing comparison chart (2025 Yellow vs 2026 Orange)
  const omittedChartData = useMemo(() => {
    const keys: Array<"firmas" | "modulos" | "servicios"> = [
      "firmas",
      "modulos",
      "servicios",
    ];
    const shortLabels: Record<string, string> = {
      firmas: "Firmas PFX y Promos",
      modulos: "Módulos Adicionales",
      servicios: "Servicios y Otros",
    };
    return keys.map((k) => {
      const c25 = data.omitted2025.categories.find((c) => c.key === k);
      const c26 = data.omitted2026.categories.find((c) => c.key === k);
      const v25 =
        metricMode === "base"
          ? c25?.base ?? 0
          : metricMode === "count"
          ? c25?.count ?? 0
          : c25?.revenue ?? 0;
      const v26 =
        metricMode === "base"
          ? c26?.base ?? 0
          : metricMode === "count"
          ? c26?.count ?? 0
          : c26?.revenue ?? 0;
      return {
        key: k,
        label: shortLabels[k],
        v2025: v25,
        v2026: v26,
        count25: c25?.count ?? 0,
        count26: c26?.count ?? 0,
        base25: c25?.base ?? 0,
        base26: c26?.base ?? 0,
        rev25: c25?.revenue ?? 0,
        rev26: c26?.revenue ?? 0,
      };
    });
  }, [data.omitted2025, data.omitted2026, metricMode]);

  const activeOmittedYear =
    omittedYearView === "2026" ? data.omitted2026 : data.omitted2025;

  const newPlansShareAnnual2026 =
    kpiSummary.v26 > 0 ? (kpiSummary.new26 / kpiSummary.v26) * 100 : 0;

  return (
    <div className="space-y-6 pb-12">
      {/* HEADER BAR + COLOR LEGEND + METRIC SWITCHER */}
      <div className="bg-white border border-slate-200 rounded-xl px-5 py-4 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-slate-500">
            <span>UpConta S.A.S.</span>
            <span className="text-slate-300">/</span>
            <span className="text-[#0B2545]">
              Dashboard Años · Solo Planes 2025 vs 2026
            </span>
          </div>
          <h2 className="text-xl sm:text-2xl font-bold text-[#0B2545] tracking-tight mt-0.5">
            Análisis Estadístico de Planes y Líneas de Crecimiento
          </h2>
          <div className="mt-1.5 flex flex-wrap items-center gap-x-5 gap-y-1 text-xs text-slate-600">
            <span className="inline-flex items-center gap-1.5 font-semibold">
              <span className="w-3 h-3 rounded-xs bg-[#FACC15] border border-[#CA8A04] inline-block" />
              <span className="text-[#854D0E]">
                Año 2025 (01/01 – {data.cutoff2025})
              </span>
            </span>
            <span className="inline-flex items-center gap-1.5 font-semibold">
              <span className="w-3 h-3 rounded-xs bg-[#F97316] border border-[#C2410C] inline-block" />
              <span className="text-[#C2410C]">
                Año 2026 (01/01 – {data.cutoff2026} · parcial Dic)
              </span>
            </span>
            <span className="text-slate-500">
              Excluye firmas PFX, módulos adicionales y servicios (detallados al final).
            </span>
          </div>
        </div>

        {/* Metric Switcher */}
        <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-lg border border-slate-200 self-start lg:self-center shrink-0">
          {(
            [
              { id: "revenue", label: "Total Planes c/IVA ($)" },
              { id: "base", label: "Base Imponible ($)" },
              { id: "count", label: "N° Ventas Planes" },
            ] as const
          ).map((opt) => (
            <button
              key={opt.id}
              onClick={() => setMetricMode(opt.id)}
              className={`px-3 py-1.5 rounded-md text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                metricMode === opt.id
                  ? "bg-[#0B2545] text-white"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>

      {/* EXECUTIVE SUMMARY BANNER (SOLO PLANES) */}
      <section className="bg-[#0B2545] text-white rounded-xl border border-[#163A66] overflow-hidden">
        <div className="px-5 py-4 border-b border-white/10 flex flex-col md:flex-row md:items-center md:justify-between gap-3">
          <div className="flex items-start gap-3">
            <div className="w-9 h-9 rounded-lg bg-[#F97316]/20 border border-[#F97316]/40 flex items-center justify-center shrink-0 mt-0.5">
              <CheckCircle2 className="w-5 h-5 text-[#FB923C]" />
            </div>
            <div>
              <div className="text-[11px] font-bold uppercase tracking-widest text-[#FACC15]">
                Rendimiento Exclusivo de Planes · 2025 vs 2026
              </div>
              <h3 className="text-base sm:text-lg font-bold text-white leading-snug mt-0.5">
                En venta pura de planes, <span className="text-[#FB923C]">2026 supera a 2025 en los 11 meses cerrados</span> (Ene–Nov{" "}
                <span className="text-[#FACC15] tabular-nums">
                  {fmtPct(kpiSummary.pctJn)}
                </span>
                ) y rebasó todo 2025 completo el{" "}
                <span className="text-[#FB923C] tabular-nums">
                  {data.milestones.surpassedFullYear2025Plans.date}
                </span>
                .
              </h3>
            </div>
          </div>
          <div className="shrink-0 text-left md:text-right">
            <div className="text-[11px] uppercase tracking-wider text-slate-300">
              Crecimiento Mismo Período (01 Ene – 14 Dic)
            </div>
            <div className="text-2xl sm:text-3xl font-extrabold text-[#FB923C] tabular-nums">
              {fmtPct(kpiSummary.pctYtd)}
            </div>
          </div>
        </div>

        {/* 4-column flat KPI strip */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-white/10">
          <div className="p-4 sm:p-5">
            <div className="flex items-center gap-1.5 text-[11px] uppercase tracking-wider text-[#FACC15] font-semibold">
              <span className="w-2 h-2 rounded-xs bg-[#FACC15] inline-block" />
              Solo Planes 2025 (Año Completo)
            </div>
            <div className="text-2xl font-bold text-white tabular-nums mt-1">
              {formatMetric(kpiSummary.v25)}
            </div>
            <div className="mt-1.5 text-xs text-slate-300 tabular-nums">
              {fmtInt(data.summary2025.plansCount)} ventas · Base{" "}
              {fmtMoney(data.summary2025.plansBase)}
            </div>
            <div className="text-[11px] text-slate-400 mt-1 tabular-nums">
              93.2% del total facturado PDF 2025
            </div>
          </div>

          <div className="p-4 sm:p-5">
            <div className="flex items-center gap-1.5 text-[11px] uppercase tracking-wider text-[#FB923C] font-semibold">
              <span className="w-2 h-2 rounded-xs bg-[#F97316] inline-block" />
              Solo Planes 2026 (al 14 Dic)
            </div>
            <div className="text-2xl font-bold text-white tabular-nums mt-1">
              {formatMetric(kpiSummary.v26)}
            </div>
            <div className="mt-1.5 flex items-center gap-1.5 text-xs tabular-nums">
              <span className="text-[#FB923C] font-semibold flex items-center">
                <ArrowUpRight className="w-3.5 h-3.5 mr-0.5" />
                {fmtPct(kpiSummary.pctFull)} vs todo 2025
              </span>
            </div>
            <div className="text-[11px] text-slate-400 mt-1 tabular-nums">
              {fmtInt(data.summary2026.plansCount)} ventas · Base{" "}
              {fmtMoney(data.summary2026.plansBase)}
            </div>
          </div>

          <div className="p-4 sm:p-5">
            <div className="text-[11px] uppercase tracking-wider text-slate-300 font-semibold">
              Nuevos Planes 2026 (Desde Mar–May)
            </div>
            <div className="text-2xl font-bold text-[#FB923C] tabular-nums mt-1">
              {formatMetric(kpiSummary.new26)}
            </div>
            <div className="mt-1.5 text-xs text-slate-200 tabular-nums">
              Ya representan{" "}
              <strong className="text-white">
                {newPlansShareAnnual2026.toFixed(1)}%
              </strong>{" "}
              de todos los planes 2026.
            </div>
            <div className="text-[11px] text-slate-400 mt-1 tabular-nums">
              Pico de adopción: {data.milestones.newPlansPeakSharePct}% en{" "}
              {data.milestones.newPlansPeakMonth}
            </div>
          </div>

          <div className="p-4 sm:p-5">
            <div className="text-[11px] uppercase tracking-wider text-slate-300 font-semibold">
              Cruce de Meta Anual 2025 (Planes)
            </div>
            <div className="text-2xl font-bold text-[#FACC15] tabular-nums mt-1">
              {data.milestones.surpassedFullYear2025Plans.date}
            </div>
            <div className="mt-1.5 text-xs text-slate-200 tabular-nums">
              Rebasó los {fmtMoney(data.summary2025.plansRevenue)} de todo 2025 en{" "}
              <strong className="text-white">Octubre</strong>.
            </div>
            <div className="text-[11px] text-slate-400 mt-1 tabular-nums">
              Ene–Nov: {formatMetric(kpiSummary.jn26)} vs{" "}
              {formatMetric(kpiSummary.jn25)}
            </div>
          </div>
        </div>
      </section>

      {/* TOP-SELLING PLAN HIGHLIGHTS: 2025 VS 2026 (NUEVA PARRILLA ABR/MAY 2026) */}
      <section className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-white border border-slate-200 rounded-xl p-4">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold uppercase tracking-wider text-[#A16207]">
              Producto Más Vendido 2025 (Catálogo 2025)
            </span>
            <span className="w-2.5 h-2.5 rounded-xs bg-[#FACC15] border border-[#CA8A04]" />
          </div>
          <div className="text-lg font-bold text-[#0B2545] mt-1.5 truncate">
            {topHeadlineStats.top25Cnt?.plan}
          </div>
          <div className="text-sm font-bold text-[#A16207] tabular-nums mt-0.5">
            {fmtInt(topHeadlineStats.top25Cnt?.count ?? 0)} ventas ·{" "}
            {fmtMoney(topHeadlineStats.top25Cnt?.revenue ?? 0)}
          </div>
          <div className="text-[11px] text-slate-500 mt-1.5 pt-1.5 border-t border-slate-100 tabular-nums">
            #1 en ingresos 2025:{" "}
            <strong className="text-slate-700">
              {topHeadlineStats.top25Rev?.plan}
            </strong>{" "}
            ({fmtMoney(topHeadlineStats.top25Rev?.revenue ?? 0)})
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-4">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold uppercase tracking-wider text-[#C2410C]">
              Líder en Ingresos 2026 (Nuevo Plan 2026)
            </span>
            <span className="w-2.5 h-2.5 rounded-xs bg-[#F97316] border border-[#C2410C]" />
          </div>
          <div className="text-lg font-bold text-[#0B2545] mt-1.5 truncate">
            {topHeadlineStats.top26Rev?.plan}
          </div>
          <div className="text-sm font-bold text-[#EA580C] tabular-nums mt-0.5">
            {fmtMoney(topHeadlineStats.top26Rev?.revenue ?? 0)} ·{" "}
            {fmtInt(topHeadlineStats.top26Rev?.count ?? 0)} ventas
          </div>
          <div className="text-[11px] text-slate-500 mt-1.5 pt-1.5 border-t border-slate-100 tabular-nums">
            Lanzado en 2026 y #1 absoluto en facturación de planes (Base{" "}
            {fmtMoney(topHeadlineStats.top26Rev?.base ?? 0)})
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-4">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold uppercase tracking-wider text-[#EA580C]">
              Nuevo Plan Más Vendido (Abr–Dic 2026)
            </span>
            <Sparkles className="w-4 h-4 text-[#F97316]" />
          </div>
          <div className="text-lg font-bold text-[#0B2545] mt-1.5 truncate">
            {topHeadlineStats.topNew26Cnt?.plan}
          </div>
          <div className="text-sm font-bold text-[#EA580C] tabular-nums mt-0.5">
            {fmtInt(topHeadlineStats.topNew26Cnt?.count ?? 0)} ventas (
            {fmtInt(topHeadlineStats.topNew26Cnt?.qty ?? 0)} lic.) ·{" "}
            {fmtMoney(topHeadlineStats.topNew26Cnt?.revenue ?? 0)}
          </div>
          <div className="text-[11px] text-slate-500 mt-1.5 pt-1.5 border-t border-slate-100 tabular-nums">
            Seguido por <strong className="text-slate-700">Up Ideal +</strong>{" "}
            (179 ventas), <strong className="text-slate-700">ERP Start</strong>{" "}
            (102) y <strong className="text-slate-700">Up Light</strong> (85)
          </div>
        </div>
      </section>

      {/* SECTION 1: COMPARATIVO MENSUAL CON LÍNEAS DE CRECIMIENTO + CURVA ACUMULADA YTD */}
      <section className="grid grid-cols-1 xl:grid-cols-12 gap-5">
        {/* Monthly Composed Chart: Bars + Trend/Growth Lines (2025 Yellow vs 2026 Orange) */}
        <div className="xl:col-span-7 bg-white border border-slate-200 rounded-xl p-5">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 mb-4">
            <div>
              <h3 className="text-base font-bold text-[#0B2545] flex items-center gap-2">
                <BarChart3 className="w-4 h-4 text-[#F97316]" />
                Comparativo Mensual de Planes con Líneas de Crecimiento
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                {metricLabel} · Barras y líneas de tendencia mensual (*Dic 2026 al 14/12)
              </p>
            </div>
            <div className="flex items-center gap-4 text-xs font-semibold shrink-0">
              <span className="flex items-center gap-1.5 text-[#854D0E]">
                <span className="w-3 h-3 rounded-xs bg-[#FACC15] border border-[#CA8A04] inline-block" />
                2025
              </span>
              <span className="flex items-center gap-1.5 text-[#C2410C]">
                <span className="w-3 h-3 rounded-xs bg-[#F97316] border border-[#C2410C] inline-block" />
                2026
              </span>
            </div>
          </div>

          <div className="h-[320px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <ComposedChart
                data={monthlyChartData}
                margin={{ top: 12, right: 10, left: 4, bottom: 4 }}
                barGap={3}
              >
                <CartesianGrid
                  strokeDasharray="3 3"
                  vertical={false}
                  stroke="#E2E8F0"
                />
                <XAxis
                  dataKey="shortLabel"
                  tick={{ fill: "#475569", fontSize: 11, fontWeight: 600 }}
                  axisLine={{ stroke: "#CBD5E1" }}
                  tickLine={false}
                />
                <YAxis
                  tick={{ fill: "#64748B", fontSize: 11 }}
                  axisLine={false}
                  tickLine={false}
                  tickFormatter={formatAxisMetric}
                  width={56}
                />
                <Tooltip
                  cursor={{ fill: "#F8FAFC" }}
                  content={({ active, payload }) => {
                    if (!active || !payload || !payload.length) return null;
                    const row = payload[0].payload;
                    return (
                      <div className="bg-white border border-slate-200 rounded-lg shadow-lg p-3 text-xs min-w-[225px] tabular-nums">
                        <div className="font-bold text-[#0B2545] pb-1.5 mb-1.5 border-b border-slate-100 flex items-center justify-between">
                          <span>{row.label} (Solo Planes)</span>
                          {row.partial2026 && (
                            <span className="text-[10px] font-semibold text-[#C2410C]">
                              Corte 14/12
                            </span>
                          )}
                        </div>
                        <div className="space-y-1">
                          <div className="flex justify-between gap-4">
                            <span className="text-[#C2410C] font-semibold">
                              2026 (Naranja):
                            </span>
                            <span className="font-bold text-[#0B2545]">
                              {formatMetric(row.v2026)}
                            </span>
                          </div>
                          <div className="flex justify-between gap-4">
                            <span className="text-[#A16207] font-semibold">
                              2025 (Amarillo):
                            </span>
                            <span className="font-semibold text-slate-700">
                              {formatMetric(row.v2025)}
                            </span>
                          </div>
                          <div className="pt-1 mt-1 border-t border-slate-100 flex justify-between gap-4">
                            <span className="text-slate-500">Crecimiento YoY:</span>
                            <span
                              className={`font-bold ${
                                row.diff >= 0
                                  ? "text-emerald-600"
                                  : "text-red-600"
                              }`}
                            >
                              {fmtPct(row.pct)}
                            </span>
                          </div>
                        </div>
                      </div>
                    );
                  }}
                />
                <Bar
                  dataKey="v2025"
                  name="Planes 2025"
                  fill={COLOR_2025_BAR}
                  fillOpacity={0.85}
                  radius={[3, 3, 0, 0]}
                  maxBarSize={18}
                />
                <Bar
                  dataKey="v2026"
                  name="Planes 2026"
                  fill={COLOR_2026_BAR}
                  fillOpacity={0.9}
                  radius={[3, 3, 0, 0]}
                  maxBarSize={18}
                >
                  {monthlyChartData.map((entry) => (
                    <Cell
                      key={entry.month}
                      fill={entry.partial2026 ? COLOR_2026_LIGHT : COLOR_2026_BAR}
                    />
                  ))}
                </Bar>
                <Line
                  type="monotone"
                  dataKey="v2025"
                  name="Línea Tendencia 2025"
                  stroke={COLOR_2025_LINE}
                  strokeWidth={2.25}
                  dot={{ r: 3, fill: COLOR_2025_BAR, stroke: COLOR_2025_LINE, strokeWidth: 1.5 }}
                  activeDot={{ r: 5 }}
                />
                <Line
                  type="monotone"
                  dataKey="v2026"
                  name="Línea Crecimiento 2026"
                  stroke={COLOR_2026_LINE}
                  strokeWidth={2.5}
                  dot={{ r: 3.5, fill: COLOR_2026_BAR, stroke: COLOR_2026_LINE, strokeWidth: 1.5 }}
                  activeDot={{ r: 5 }}
                />
              </ComposedChart>
            </ResponsiveContainer>
          </div>
          <div className="mt-3 pt-2.5 border-t border-slate-100 flex flex-wrap items-center gap-x-5 gap-y-1 text-[11px] text-slate-500 tabular-nums">
            <span>
              <strong className="text-[#C2410C]">Sep 2026:</strong> Mes pico de planes 2026 ({fmtMoney(data.monthly[8].rev2026)})
            </span>
            <span>
              <strong className="text-[#A16207]">Dic 2025:</strong> Pico por lotes corporativos de planes el 30/12 ({fmtMoney(data.monthly[11].rev2025)} solo planes)
            </span>
          </div>
        </div>

        {/* Cumulative Growth Curve YTD (2025 Yellow vs 2026 Orange) */}
        <div className="xl:col-span-5 bg-white border border-slate-200 rounded-xl p-5">
          <div className="mb-4">
            <h3 className="text-base font-bold text-[#0B2545] flex items-center gap-2">
              <TrendingUp className="w-4 h-4 text-[#EA580C]" />
              Curva de Crecimiento Acumulado (YTD)
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              2026 (Naranja) supera a 2025 (Amarillo) desde Enero y cruza la meta anual en Octubre.
            </p>
          </div>

          <div className="h-[320px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart
                data={monthlyChartData}
                margin={{ top: 14, right: 12, left: 4, bottom: 4 }}
              >
                <defs>
                  <linearGradient id="gradOrange2026" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#F97316" stopOpacity={0.28} />
                    <stop offset="95%" stopColor="#F97316" stopOpacity={0.02} />
                  </linearGradient>
                  <linearGradient id="gradYellow2025" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#FACC15" stopOpacity={0.32} />
                    <stop offset="95%" stopColor="#FACC15" stopOpacity={0.02} />
                  </linearGradient>
                </defs>
                <CartesianGrid
                  strokeDasharray="3 3"
                  vertical={false}
                  stroke="#E2E8F0"
                />
                <XAxis
                  dataKey="shortLabel"
                  tick={{ fill: "#475569", fontSize: 11, fontWeight: 600 }}
                  axisLine={{ stroke: "#CBD5E1" }}
                  tickLine={false}
                />
                <YAxis
                  tick={{ fill: "#64748B", fontSize: 11 }}
                  axisLine={false}
                  tickLine={false}
                  tickFormatter={formatAxisMetric}
                  width={56}
                />
                <Tooltip
                  content={({ active, payload }) => {
                    if (!active || !payload || !payload.length) return null;
                    const row = payload[0].payload;
                    const lead = row.cum2026 - row.cum2025;
                    return (
                      <div className="bg-white border border-slate-200 rounded-lg shadow-lg p-3 text-xs tabular-nums">
                        <div className="font-bold text-[#0B2545] pb-1 mb-1 border-b border-slate-100">
                          Acumulado a {row.label}
                        </div>
                        <div className="flex justify-between gap-4">
                          <span className="text-[#C2410C] font-semibold">
                            Acum. 2026:
                          </span>
                          <span className="font-bold text-[#0B2545]">
                            {formatMetric(row.cum2026)}
                          </span>
                        </div>
                        <div className="flex justify-between gap-4">
                          <span className="text-[#A16207] font-semibold">
                            Acum. 2025:
                          </span>
                          <span className="font-semibold text-slate-700">
                            {formatMetric(row.cum2025)}
                          </span>
                        </div>
                        <div className="flex justify-between gap-4 pt-1 mt-1 border-t border-slate-100">
                          <span className="text-slate-500">Ventaja 2026:</span>
                          <span className="font-bold text-emerald-600">
                            +{formatMetric(lead)}
                          </span>
                        </div>
                      </div>
                    );
                  }}
                />
                <ReferenceLine
                  y={kpiSummary.v25}
                  stroke={COLOR_2025_LINE}
                  strokeDasharray="4 4"
                  strokeWidth={1.5}
                  label={{
                    value: `Cierre 2025 (${formatAxisMetric(kpiSummary.v25)})`,
                    position: "insideTopLeft",
                    fill: COLOR_2025_TEXT,
                    fontSize: 11,
                    fontWeight: 700,
                  }}
                />
                <Area
                  type="monotone"
                  dataKey="cum2025"
                  name="Acumulado 2025 (Amarillo)"
                  stroke={COLOR_2025_LINE}
                  strokeWidth={2.5}
                  fill="url(#gradYellow2025)"
                  dot={{ r: 3, fill: COLOR_2025_BAR, stroke: COLOR_2025_LINE }}
                />
                <Area
                  type="monotone"
                  dataKey="cum2026"
                  name="Acumulado 2026 (Naranja)"
                  stroke={COLOR_2026_LINE}
                  strokeWidth={2.75}
                  fill="url(#gradOrange2026)"
                  dot={{ r: 3.5, fill: COLOR_2026_BAR, stroke: COLOR_2026_LINE }}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>

          <div className="mt-3 pt-2.5 border-t border-slate-100 text-[11px] text-slate-600 tabular-nums">
            Brecha acumulada al cierre de Noviembre:{" "}
            <strong className="text-[#C2410C]">
              +{formatMetric(kpiSummary.diffJn)}
            </strong>{" "}
            ({fmtPct(kpiSummary.pctJn)} sobre Ene–Nov 2025).
          </div>
        </div>
      </section>

      {/* SECTION 2: LÍNEA DE CRECIMIENTO INTERANUAL (%) + TRANSICIÓN A NUEVOS PLANES 2026 */}
      <section className="grid grid-cols-1 xl:grid-cols-12 gap-5">
        {/* YoY Monthly Growth Rate Line Chart (Ene–Nov closed months) */}
        <div className="xl:col-span-5 bg-white border border-slate-200 rounded-xl p-5">
          <div className="mb-4">
            <h3 className="text-base font-bold text-[#0B2545] flex items-center gap-2">
              <TrendingUp className="w-4 h-4 text-[#F97316]" />
              Tasa de Crecimiento Mensual YoY (2026 vs 2025)
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Variación porcentual de Solo Planes en los 11 meses cerrados (Ene–Nov).
            </p>
          </div>

          <div className="h-[290px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <ComposedChart
                data={closedMonthsGrowthData}
                margin={{ top: 12, right: 12, left: 0, bottom: 4 }}
              >
                <CartesianGrid
                  strokeDasharray="3 3"
                  vertical={false}
                  stroke="#E2E8F0"
                />
                <XAxis
                  dataKey="shortLabel"
                  tick={{ fill: "#475569", fontSize: 11, fontWeight: 600 }}
                  axisLine={{ stroke: "#CBD5E1" }}
                  tickLine={false}
                />
                <YAxis
                  tick={{ fill: "#64748B", fontSize: 11 }}
                  axisLine={false}
                  tickLine={false}
                  tickFormatter={(v) => `${v > 0 ? "+" : ""}${v}%`}
                  width={52}
                />
                <Tooltip
                  content={({ active, payload }) => {
                    if (!active || !payload || !payload.length) return null;
                    const row = payload[0].payload;
                    return (
                      <div className="bg-white border border-slate-200 rounded-lg shadow-lg p-3 text-xs tabular-nums">
                        <div className="font-bold text-[#0B2545] pb-1 mb-1 border-b border-slate-100">
                          {row.label}: 2026 vs 2025
                        </div>
                        <div className="flex justify-between gap-4">
                          <span className="text-slate-500">Crecimiento YoY:</span>
                          <span className="font-bold text-[#C2410C]">
                            {fmtPct(row.pct)}
                          </span>
                        </div>
                        <div className="flex justify-between gap-4">
                          <span className="text-[#C2410C]">2026:</span>
                          <span className="font-semibold text-slate-800">
                            {formatMetric(row.v2026)}
                          </span>
                        </div>
                        <div className="flex justify-between gap-4">
                          <span className="text-[#A16207]">2025:</span>
                          <span className="font-semibold text-slate-600">
                            {formatMetric(row.v2025)}
                          </span>
                        </div>
                      </div>
                    );
                  }}
                />
                <ReferenceLine y={0} stroke="#94A3B8" strokeWidth={1} />
                <Bar
                  dataKey="pct"
                  name="Crecimiento YoY %"
                  fill="#FED7AA"
                  radius={[3, 3, 0, 0]}
                  maxBarSize={22}
                />
                <Line
                  type="monotone"
                  dataKey="pct"
                  name="Línea de Crecimiento %"
                  stroke={COLOR_2026_LINE}
                  strokeWidth={2.75}
                  dot={{ r: 4, fill: COLOR_2026_BAR, stroke: COLOR_2026_LINE, strokeWidth: 1.5 }}
                  activeDot={{ r: 6 }}
                />
              </ComposedChart>
            </ResponsiveContainer>
          </div>
          <div className="mt-3 pt-2.5 border-t border-slate-100 text-[11px] text-slate-500 tabular-nums">
            Picos de aceleración en planes:{" "}
            <strong className="text-[#C2410C]">Mayo (+168.7%)</strong>,{" "}
            <strong className="text-[#C2410C]">Marzo (+152.0%)</strong> y{" "}
            <strong className="text-[#C2410C]">Septiembre (+145.4%)</strong>.
          </div>
        </div>

        {/* New 2026 Plans Adoption Curve (Mar–May 2026 Launch Transition) */}
        <div className="xl:col-span-7 bg-white border border-slate-200 rounded-xl p-5">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 mb-4">
            <div>
              <h3 className="text-base font-bold text-[#0B2545] flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-[#F97316]" />
                Evolución 2026: Catálogo Anterior (2025) vs Nuevos Planes 2026
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Desde Marzo–Mayo 2026 despegan los nuevos planes (Up Inicial, Ideal +, Profesional +, Light, Base, Power, Ultra, ERP Start/Plus y Contador).
              </p>
            </div>
          </div>

          <div className="h-[290px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <ComposedChart
                data={monthlyChartData}
                margin={{ top: 12, right: 12, left: 4, bottom: 4 }}
              >
                <CartesianGrid
                  strokeDasharray="3 3"
                  vertical={false}
                  stroke="#E2E8F0"
                />
                <XAxis
                  dataKey="shortLabel"
                  tick={{ fill: "#475569", fontSize: 11, fontWeight: 600 }}
                  axisLine={{ stroke: "#CBD5E1" }}
                  tickLine={false}
                />
                <YAxis
                  yAxisId="left"
                  tick={{ fill: "#64748B", fontSize: 11 }}
                  axisLine={false}
                  tickLine={false}
                  tickFormatter={formatAxisMetric}
                  width={56}
                />
                <YAxis
                  yAxisId="right"
                  orientation="right"
                  domain={[0, 100]}
                  tick={{ fill: "#0B2545", fontSize: 11, fontWeight: 600 }}
                  axisLine={false}
                  tickLine={false}
                  tickFormatter={(v) => `${v}%`}
                  width={42}
                />
                <Tooltip
                  content={({ active, payload }) => {
                    if (!active || !payload || !payload.length) return null;
                    const row = payload[0].payload;
                    return (
                      <div className="bg-white border border-slate-200 rounded-lg shadow-lg p-3 text-xs tabular-nums min-w-[230px]">
                        <div className="font-bold text-[#0B2545] pb-1 mb-1 border-b border-slate-100">
                          {row.label} 2026 · Composición de Planes
                        </div>
                        <div className="space-y-1">
                          <div className="flex justify-between gap-4">
                            <span className="text-[#C2410C] font-semibold">
                              Nuevos Planes 2026:
                            </span>
                            <span className="font-bold text-[#0B2545]">
                              {formatMetric(row.new2026)}
                            </span>
                          </div>
                          <div className="flex justify-between gap-4">
                            <span className="text-[#A16207] font-semibold">
                              Catálogo Anterior 2025:
                            </span>
                            <span className="font-semibold text-slate-700">
                              {formatMetric(row.legacy2026)}
                            </span>
                          </div>
                          <div className="flex justify-between gap-4 pt-1 mt-1 border-t border-slate-100">
                            <span className="text-slate-600 font-semibold">
                              % Nuevos Planes:
                            </span>
                            <span className="font-extrabold text-[#0B2545]">
                              {row.newSharePct.toFixed(1)}%
                            </span>
                          </div>
                        </div>
                      </div>
                    );
                  }}
                />
                <Legend wrapperStyle={{ fontSize: "11px" }} />
                <Bar
                  yAxisId="left"
                  dataKey="legacy2026"
                  name="Planes Catálogo 2025 (Renov.)"
                  stackId="a"
                  fill={COLOR_2025_BAR}
                  maxBarSize={26}
                />
                <Bar
                  yAxisId="left"
                  dataKey="new2026"
                  name="Nuevos Planes 2026"
                  stackId="a"
                  fill={COLOR_2026_BAR}
                  radius={[3, 3, 0, 0]}
                  maxBarSize={26}
                />
                <Line
                  yAxisId="right"
                  type="monotone"
                  dataKey="newSharePct"
                  name="% Participación Nuevos Planes"
                  stroke={COLOR_GROWTH_ACCENT}
                  strokeWidth={2.5}
                  dot={{ r: 3.5, fill: "#FFFFFF", stroke: COLOR_GROWTH_ACCENT, strokeWidth: 2 }}
                />
              </ComposedChart>
            </ResponsiveContainer>
          </div>
          <div className="mt-3 pt-2.5 border-t border-slate-100 flex flex-wrap items-center gap-x-5 gap-y-1 text-[11px] text-slate-500 tabular-nums">
            <span>
              <strong className="text-[#0B2545]">Ene–Feb 2026:</strong> 0% nuevos planes (solo catálogo 2025)
            </span>
            <span>
              <strong className="text-[#C2410C]">Abr–Dic 2026:</strong> Los nuevos planes superan el 50% y llegan al{" "}
              <strong>81.7%</strong> en Sep y <strong>78.1%</strong> en Nov.
            </span>
          </div>
        </div>
      </section>

      {/* SECTION 3: PRODUCTO MÁS VENDIDO — GRÁFICOS ESTADÍSTICOS 2025 (AMARILLO) VS 2026 (NARANJA) */}
      <section className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-200 space-y-3">
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3">
            <div>
              <h3 className="text-base font-bold text-[#0B2545] flex items-center gap-2">
                <Award className="w-4 h-4 text-[#F97316]" />
                Producto Más Vendido — Planes 2025 (Amarillo) vs Planes 2026 (Naranja)
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Comparación separada por año respetando que en 2025 existían otros planes y desde abril/mayo 2026 ingresó la nueva parrilla comercial. Solo planes (sin firmas ni servicios).
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {/* 2026 Catalog Era Filter */}
              <div className="flex items-center bg-slate-100 p-0.5 rounded-lg border border-slate-200 text-xs">
                <span className="px-2 text-slate-400 hidden sm:inline-flex items-center">
                  <Filter className="w-3.5 h-3.5" />
                </span>
                {(
                  [
                    { id: "all", label: "Todos 2026" },
                    { id: "nuevo_2026", label: "Solo Nuevos 2026" },
                    { id: "apr_dec", label: "Abr–Dic 2026" },
                  ] as const
                ).map((f) => (
                  <button
                    key={f.id}
                    onClick={() => setPlanFilter2026(f.id)}
                    className={`px-2.5 py-1 rounded-md font-semibold cursor-pointer whitespace-nowrap ${
                      planFilter2026 === f.id
                        ? "bg-[#F97316] text-white"
                        : "text-slate-600 hover:text-slate-900"
                    }`}
                  >
                    {f.label}
                  </button>
                ))}
              </div>

              {/* Sort Toggle */}
              <div className="flex items-center bg-slate-100 p-0.5 rounded-lg border border-slate-200 text-xs">
                <button
                  onClick={() => setPlanSort("revenue")}
                  className={`px-2.5 py-1 rounded-md font-semibold cursor-pointer whitespace-nowrap ${
                    planSort === "revenue"
                      ? "bg-[#0B2545] text-white"
                      : "text-slate-600 hover:text-slate-900"
                  }`}
                >
                  Por Ingresos ($)
                </button>
                <button
                  onClick={() => setPlanSort("count")}
                  className={`px-2.5 py-1 rounded-md font-semibold cursor-pointer whitespace-nowrap ${
                    planSort === "count"
                      ? "bg-[#0B2545] text-white"
                      : "text-slate-600 hover:text-slate-900"
                  }`}
                >
                  Por N° Ventas
                </button>
              </div>
            </div>
          </div>

          {/* Month Selector Bar */}
          <div className="flex items-center gap-1 overflow-x-auto pb-0.5">
            <button
              onClick={() => setSelectedMonth(0)}
              className={`px-3 py-1.5 rounded-md text-xs font-semibold cursor-pointer whitespace-nowrap border transition-colors ${
                selectedMonth === 0
                  ? "bg-[#0B2545] text-white border-[#0B2545]"
                  : "bg-white text-slate-600 border-slate-200 hover:bg-slate-50"
              }`}
            >
              Año Completo
            </button>
            {data.monthly.map((m) => (
              <button
                key={m.month}
                onClick={() => setSelectedMonth(m.month)}
                className={`px-2.5 py-1.5 rounded-md text-xs font-semibold cursor-pointer whitespace-nowrap border transition-colors ${
                  selectedMonth === m.month
                    ? "bg-[#F97316] text-white border-[#EA580C]"
                    : "bg-white text-slate-600 border-slate-200 hover:bg-slate-50"
                }`}
              >
                {m.shortLabel}
              </button>
            ))}
          </div>
        </div>

        {/* Two Side-by-Side Horizontal Bar Charts: 2025 Yellow | 2026 Orange */}
        <div className="grid grid-cols-1 xl:grid-cols-2 divide-y xl:divide-y-0 xl:divide-x divide-slate-200">
          {/* LEFT: TOP 10 PLANES 2025 (AMARILLO) */}
          <div className="p-5">
            <div className="flex items-center justify-between mb-3">
              <div>
                <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#A16207]">
                  <span className="w-2.5 h-2.5 rounded-xs bg-[#FACC15] border border-[#CA8A04] inline-block" />
                  Top 10 Planes 2025 —{" "}
                  {selectedMonth === 0
                    ? "Año Completo"
                    : data.monthly[selectedMonth - 1].label}
                </div>
                <div className="text-[11px] text-slate-500 mt-0.5">
                  Catálogo 2025 (Up Intermedio, Básico, Profesional, Integrales, Fedotaxi)
                </div>
              </div>
              <div className="text-xs font-bold text-[#854D0E] tabular-nums">
                {planSort === "count"
                  ? `${fmtInt(planRankings.total25)} ventas`
                  : fmtMoney(planRankings.total25)}
              </div>
            </div>

            <div className="h-[360px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={planRankings.top25}
                  layout="vertical"
                  margin={{ top: 4, right: 20, left: 4, bottom: 4 }}
                >
                  <CartesianGrid
                    strokeDasharray="3 3"
                    horizontal={false}
                    stroke="#E2E8F0"
                  />
                  <XAxis
                    type="number"
                    tick={{ fill: "#64748B", fontSize: 11 }}
                    axisLine={false}
                    tickLine={false}
                    tickFormatter={(v) =>
                      planSort === "count" ? fmtInt(v) : fmtCompactMoney(v)
                    }
                  />
                  <YAxis
                    type="category"
                    dataKey="shortPlan"
                    width={175}
                    tick={{ fill: "#1E293B", fontSize: 11, fontWeight: 600 }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <Tooltip
                    cursor={{ fill: "#FEFCE8" }}
                    content={({ active, payload }) => {
                      if (!active || !payload || !payload.length) return null;
                      const p = payload[0].payload;
                      return (
                        <div className="bg-white border border-slate-200 rounded-lg shadow-lg p-3 text-xs tabular-nums min-w-[215px]">
                          <div className="font-bold text-[#854D0E] pb-1 mb-1 border-b border-slate-100">
                            {p.plan} (2025)
                          </div>
                          <div className="flex justify-between gap-4">
                            <span className="text-slate-500">Total c/IVA:</span>
                            <span className="font-bold text-slate-900">
                              {fmtMoney(p.revenue)}
                            </span>
                          </div>
                          <div className="flex justify-between gap-4">
                            <span className="text-slate-500">Base Imponible:</span>
                            <span className="font-semibold text-slate-700">
                              {fmtMoney(p.base)}
                            </span>
                          </div>
                          <div className="flex justify-between gap-4">
                            <span className="text-slate-500">Ventas / Licencias:</span>
                            <span className="font-semibold text-slate-700">
                              {fmtInt(p.count)} ventas ({fmtInt(p.qty)} uds)
                            </span>
                          </div>
                          <div className="flex justify-between gap-4 pt-1 mt-1 border-t border-slate-100">
                            <span className="text-slate-500">Participación:</span>
                            <span className="font-bold text-[#A16207]">
                              {p.sharePct}%
                            </span>
                          </div>
                        </div>
                      );
                    }}
                  />
                  <Bar
                    dataKey="value"
                    name="Planes 2025"
                    fill={COLOR_2025_BAR}
                    radius={[0, 4, 4, 0]}
                    barSize={20}
                  >
                    {planRankings.top25.map((entry, idx) => (
                      <Cell
                        key={entry.plan}
                        fill={idx === 0 ? "#EAB308" : COLOR_2025_BAR}
                      />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* RIGHT: TOP 10 PLANES 2026 (NARANJA) */}
          <div className="p-5">
            <div className="flex items-center justify-between mb-3">
              <div>
                <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#C2410C]">
                  <span className="w-2.5 h-2.5 rounded-xs bg-[#F97316] border border-[#C2410C] inline-block" />
                  Top 10 Planes 2026 —{" "}
                  {selectedMonth === 0
                    ? planFilter2026 === "nuevo_2026"
                      ? "Solo Nuevos Planes 2026"
                      : planFilter2026 === "apr_dec"
                      ? "Abril – Diciembre 2026"
                      : "Año Completo"
                    : data.monthly[selectedMonth - 1].label}
                </div>
                <div className="text-[11px] text-slate-500 mt-0.5">
                  Naranja intenso = Nuevo Plan 2026 · Naranja claro = Catálogo anterior renovado
                </div>
              </div>
              <div className="text-xs font-bold text-[#C2410C] tabular-nums">
                {planSort === "count"
                  ? `${fmtInt(planRankings.total26)} ventas`
                  : fmtMoney(planRankings.total26)}
              </div>
            </div>

            <div className="h-[360px] w-full">
              {planRankings.top26.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center text-center text-slate-500 text-xs px-6">
                  <Layers className="w-8 h-8 text-slate-300 mb-2" />
                  <p className="font-semibold text-slate-700">
                    Sin ventas de Nuevos Planes en{" "}
                    {data.monthly[selectedMonth - 1]?.label} 2026
                  </p>
                  <p className="mt-1">
                    La nueva parrilla de planes 2026 inició su despliegue a partir de Marzo–Mayo 2026. Cambia el filtro a "Todos 2026" o elige desde Marzo en adelante.
                  </p>
                </div>
              ) : (
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={planRankings.top26}
                    layout="vertical"
                    margin={{ top: 4, right: 20, left: 4, bottom: 4 }}
                  >
                    <CartesianGrid
                      strokeDasharray="3 3"
                      horizontal={false}
                      stroke="#E2E8F0"
                    />
                    <XAxis
                      type="number"
                      tick={{ fill: "#64748B", fontSize: 11 }}
                      axisLine={false}
                      tickLine={false}
                      tickFormatter={(v) =>
                        planSort === "count" ? fmtInt(v) : fmtCompactMoney(v)
                      }
                    />
                    <YAxis
                      type="category"
                      dataKey="shortPlan"
                      width={175}
                      tick={{ fill: "#1E293B", fontSize: 11, fontWeight: 600 }}
                      axisLine={false}
                      tickLine={false}
                    />
                    <Tooltip
                      cursor={{ fill: "#FFF7ED" }}
                      content={({ active, payload }) => {
                        if (!active || !payload || !payload.length) return null;
                        const p = payload[0].payload;
                        return (
                          <div className="bg-white border border-slate-200 rounded-lg shadow-lg p-3 text-xs tabular-nums min-w-[225px]">
                            <div className="font-bold text-[#C2410C] pb-1 mb-1 border-b border-slate-100">
                              {p.plan}
                            </div>
                            <div className="text-[11px] font-semibold text-slate-600 mb-1.5">
                              {p.era === "nuevo_2026"
                                ? "Nuevo Plan 2026 (Parrilla Abr/May 2026)"
                                : "Plan Catálogo 2025 (Renovación en 2026)"}
                            </div>
                            <div className="flex justify-between gap-4">
                              <span className="text-slate-500">Total c/IVA:</span>
                              <span className="font-bold text-slate-900">
                                {fmtMoney(p.revenue)}
                              </span>
                            </div>
                            <div className="flex justify-between gap-4">
                              <span className="text-slate-500">Base Imponible:</span>
                              <span className="font-semibold text-slate-700">
                                {fmtMoney(p.base)}
                              </span>
                            </div>
                            <div className="flex justify-between gap-4">
                              <span className="text-slate-500">Ventas / Licencias:</span>
                              <span className="font-semibold text-slate-700">
                                {fmtInt(p.count)} ventas ({fmtInt(p.qty)} uds)
                              </span>
                            </div>
                            <div className="flex justify-between gap-4 pt-1 mt-1 border-t border-slate-100">
                              <span className="text-slate-500">Participación:</span>
                              <span className="font-bold text-[#C2410C]">
                                {p.sharePct}%
                              </span>
                            </div>
                          </div>
                        );
                      }}
                    />
                    <Bar
                      dataKey="value"
                      name="Planes 2026"
                      fill={COLOR_2026_BAR}
                      radius={[0, 4, 4, 0]}
                      barSize={20}
                    >
                      {planRankings.top26.map((entry) => (
                        <Cell
                          key={entry.plan}
                          fill={
                            entry.era === "nuevo_2026"
                              ? "#EA580C"
                              : "#FDBA74"
                          }
                        />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 4: ANÁLISIS DEL PICO DE DICIEMBRE 2025 ($48,939 c/IVA / $42,556 BASE) */}
      <section className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-200 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3">
          <div className="flex items-start gap-3">
            <div className="w-9 h-9 rounded-lg bg-[#FEF9C3] border border-[#FACC15] flex items-center justify-center shrink-0 mt-0.5">
              <AlertCircle className="w-5 h-5 text-[#A16207]" />
            </div>
            <div>
              <div className="text-[11px] font-bold uppercase tracking-wider text-[#A16207]">
                Auditoría de Facturación · Diciembre 2025
              </div>
              <h3 className="text-base font-bold text-[#0B2545] mt-0.5">
                ¿Por qué Diciembre 2025 registró{" "}
                <span className="text-[#A16207] tabular-nums">
                  {fmtMoney(data.dec2025Audit.totalPdfRevenue)}
                </span>{" "}
                c/IVA ({fmtMoney(data.dec2025Audit.totalPdfBase)} Base)?
              </h3>
              <p className="text-xs text-slate-600 mt-1 leading-relaxed max-w-4xl">
                El <strong>{data.dec2025Audit.plansSharePct}%</strong> (
                <strong className="tabular-nums text-[#0B2545]">
                  {fmtMoney(data.dec2025Audit.plansRevenue)}
                </strong>{" "}
                c/IVA) corresponde a <strong>PLANES</strong>, impulsado principalmente por{" "}
                <strong>dos facturaciones masivas el 30/12/2025</strong>:{" "}
                <em>Licencia Plan Profesional Anual Facturación Fedotaxi</em> (2,500 licencias por{" "}
                <strong>$15,812.50</strong> c/IVA) y{" "}
                <em>Plan Integral Completo mensual</em> (864 unidades por{" "}
                <strong>$10,680.65</strong> c/IVA). El{" "}
                <strong>{data.dec2025Audit.omittedSharePct}%</strong> restante (
                <strong className="tabular-nums text-slate-700">
                  {fmtMoney(data.dec2025Audit.omittedRevenue)}
                </strong>{" "}
                c/IVA) son <strong>servicios/promo omitidos</strong>, liderados por{" "}
                <em>Servicio de Personalización UpMembership</em> ($3,220.00 c/IVA) y{" "}
                <em>Promo Firma + Facturación x375</em> ($2,371.88 c/IVA).
              </p>
            </div>
          </div>

          <div className="flex items-center gap-4 shrink-0 text-xs tabular-nums">
            <div className="bg-[#FEFCE8] border border-[#FDE047] rounded-lg px-3 py-2 text-right">
              <div className="text-[10px] font-bold uppercase text-[#A16207]">
                Solo Planes Dic 2025
              </div>
              <div className="text-sm font-extrabold text-[#0B2545]">
                {fmtMoney(
                  metricMode === "base"
                    ? data.dec2025Audit.plansBase
                    : data.dec2025Audit.plansRevenue
                )}
              </div>
            </div>
            <div className="bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-right">
              <div className="text-[10px] font-bold uppercase text-slate-500">
                Servicios / Promo Omitidos
              </div>
              <div className="text-sm font-extrabold text-slate-700">
                {fmtMoney(
                  metricMode === "base"
                    ? data.dec2025Audit.omittedBase
                    : data.dec2025Audit.omittedRevenue
                )}
              </div>
            </div>
          </div>
        </div>

        <div className="p-5">
          <div className="h-[290px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={dec2025ChartData}
                layout="vertical"
                margin={{ top: 4, right: 24, left: 8, bottom: 4 }}
              >
                <CartesianGrid
                  strokeDasharray="3 3"
                  horizontal={false}
                  stroke="#E2E8F0"
                />
                <XAxis
                  type="number"
                  tick={{ fill: "#64748B", fontSize: 11 }}
                  axisLine={false}
                  tickLine={false}
                  tickFormatter={(v) => fmtCompactMoney(v)}
                />
                <YAxis
                  type="category"
                  dataKey="shortLabel"
                  width={235}
                  tick={{ fill: "#1E293B", fontSize: 11, fontWeight: 600 }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip
                  cursor={{ fill: "#F8FAFC" }}
                  content={({ active, payload }) => {
                    if (!active || !payload || !payload.length) return null;
                    const item = payload[0].payload;
                    return (
                      <div className="bg-white border border-slate-200 rounded-lg shadow-lg p-3 text-xs max-w-[290px] tabular-nums">
                        <div className="font-bold text-[#0B2545] pb-1 mb-1 border-b border-slate-100">
                          {item.label}
                        </div>
                        <div className="text-[11px] text-slate-500 mb-1.5">
                          {item.detail}
                        </div>
                        <div className="flex justify-between gap-4">
                          <span className="text-slate-500">Total c/IVA:</span>
                          <span className="font-bold text-slate-900">
                            {fmtMoney(item.revenue)}
                          </span>
                        </div>
                        <div className="flex justify-between gap-4">
                          <span className="text-slate-500">Base Imponible:</span>
                          <span className="font-semibold text-slate-700">
                            {fmtMoney(item.base)}
                          </span>
                        </div>
                        <div className="flex justify-between gap-4">
                          <span className="text-slate-500">Unidades / Cantidad:</span>
                          <span className="font-semibold text-slate-700">
                            {fmtInt(item.qty)}
                          </span>
                        </div>
                        <div className="mt-1.5 pt-1 border-t border-slate-100 font-bold text-[11px]">
                          {item.type === "plan" ? (
                            <span className="text-[#A16207]">
                              Incluido en ventas de Planes 2025
                            </span>
                          ) : (
                            <span className="text-slate-500">
                              Omitido de Planes (detallado en sección final)
                            </span>
                          )}
                        </div>
                      </div>
                    );
                  }}
                />
                <Bar dataKey="value" radius={[0, 4, 4, 0]} barSize={22}>
                  {dec2025ChartData.map((d) => (
                    <Cell
                      key={d.label}
                      fill={d.type === "plan" ? COLOR_2025_BAR : "#94A3B8"}
                    />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
          <div className="mt-2 pt-2.5 border-t border-slate-100 flex flex-wrap items-center gap-x-5 gap-y-1 text-[11px] text-slate-500">
            <span className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-xs bg-[#FACC15] border border-[#CA8A04] inline-block" />
              Barras amarillas: Planes incluidos en el dashboard (87.1% de Dic 2025)
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-xs bg-[#94A3B8] inline-block" />
              Barras grises: Servicios y Promo Firma excluidos de Planes (12.9% de Dic 2025)
            </span>
          </div>
        </div>
      </section>

      {/* SECTION 5: PATRONES DE FACTURACIÓN DE PLANES (DÍA DE SEMANA Y DÍA DEL MES) */}
      <section className="grid grid-cols-1 xl:grid-cols-12 gap-5">
        <div className="xl:col-span-5 bg-white border border-slate-200 rounded-xl p-5">
          <div className="mb-4">
            <h3 className="text-base font-bold text-[#0B2545] flex items-center gap-2">
              <Calendar className="w-4 h-4 text-[#F97316]" />
              Planes por Día de la Semana (2025 vs 2026)
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Distribución estadística de ventas de planes con línea de tendencia (2025 Amarillo · 2026 Naranja).
            </p>
          </div>
          <div className="h-[260px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <ComposedChart
                data={weekdayChartData}
                margin={{ top: 8, right: 8, left: 4, bottom: 4 }}
                barGap={3}
              >
                <CartesianGrid
                  strokeDasharray="3 3"
                  vertical={false}
                  stroke="#E2E8F0"
                />
                <XAxis
                  dataKey="shortDay"
                  tick={{ fill: "#475569", fontSize: 11, fontWeight: 600 }}
                  axisLine={{ stroke: "#CBD5E1" }}
                  tickLine={false}
                />
                <YAxis
                  tick={{ fill: "#64748B", fontSize: 11 }}
                  axisLine={false}
                  tickLine={false}
                  tickFormatter={formatAxisMetric}
                  width={52}
                />
                <Tooltip
                  formatter={(val: number, name: string) => [
                    formatMetric(val),
                    name,
                  ]}
                />
                <Legend wrapperStyle={{ fontSize: "11px" }} />
                <Bar
                  dataKey="v2025"
                  name="Planes 2025"
                  fill={COLOR_2025_BAR}
                  radius={[3, 3, 0, 0]}
                  maxBarSize={18}
                />
                <Bar
                  dataKey="v2026"
                  name="Planes 2026"
                  fill={COLOR_2026_BAR}
                  radius={[3, 3, 0, 0]}
                  maxBarSize={18}
                />
                <Line
                  type="monotone"
                  dataKey="v2026"
                  name="Tendencia 2026"
                  stroke={COLOR_2026_LINE}
                  strokeWidth={2}
                  dot={{ r: 3, fill: COLOR_2026_BAR }}
                />
              </ComposedChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="xl:col-span-7 bg-white border border-slate-200 rounded-xl p-5">
          <div className="mb-4">
            <h3 className="text-base font-bold text-[#0B2545]">
              Curva de Facturación de Planes por Día del Mes (Días 1 al 31)
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Comportamiento comparativo diario 2025 (Amarillo) vs 2026 (Naranja) — el día 30 de 2025 refleja los cierres corporativos de diciembre.
            </p>
          </div>
          <div className="h-[260px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <ComposedChart
                data={domChartData}
                margin={{ top: 8, right: 8, left: 4, bottom: 4 }}
              >
                <CartesianGrid
                  strokeDasharray="3 3"
                  vertical={false}
                  stroke="#E2E8F0"
                />
                <XAxis
                  dataKey="day"
                  tick={{ fill: "#475569", fontSize: 10, fontWeight: 600 }}
                  axisLine={{ stroke: "#CBD5E1" }}
                  tickLine={false}
                  interval={1}
                />
                <YAxis
                  tick={{ fill: "#64748B", fontSize: 11 }}
                  axisLine={false}
                  tickLine={false}
                  tickFormatter={formatAxisMetric}
                  width={52}
                />
                <Tooltip
                  labelFormatter={(l) => `Día ${l} del mes`}
                  formatter={(val: number, name: string) => [
                    formatMetric(val),
                    name,
                  ]}
                />
                <Legend wrapperStyle={{ fontSize: "11px" }} />
                <Line
                  type="monotone"
                  dataKey="v2025"
                  name="Planes 2025 (Amarillo)"
                  stroke={COLOR_2025_LINE}
                  strokeWidth={2}
                  dot={false}
                />
                <Bar
                  dataKey="v2026"
                  name="Planes 2026 (Naranja)"
                  fill={COLOR_2026_BAR}
                  fillOpacity={0.78}
                  radius={[2, 2, 0, 0]}
                  maxBarSize={14}
                />
                <Line
                  type="monotone"
                  dataKey="v2026"
                  name="Línea Tendencia 2026"
                  stroke={COLOR_2026_LINE}
                  strokeWidth={2.25}
                  dot={false}
                />
              </ComposedChart>
            </ResponsiveContainer>
          </div>
        </div>
      </section>

      {/* FINAL SECTION: DETALLE DE VALORES OMITIDOS (FIRMAS, MÓDULOS Y SERVICIOS) + RECONCILIACIÓN PDF */}
      <section className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-200 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3">
          <div>
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-500">
              <FileCheck2 className="w-4 h-4 text-[#0B2545]" />
              <span>Reconciliación Final · Conceptos Omitidos de Planes</span>
            </div>
            <h3 className="text-base sm:text-lg font-bold text-[#0B2545] mt-0.5">
              Detalle de Facturación Omitida (Firmas Electrónicas, Módulos Adicionales y Servicios)
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Estos montos fueron excluidos de los gráficos de planes para medir únicamente suscripciones de software, y se detallan aquí para cuadrar al centavo con ambos reportes PDF.
            </p>
          </div>

          <div className="flex items-center bg-slate-100 p-0.5 rounded-lg border border-slate-200 text-xs self-start lg:self-center shrink-0">
            <button
              onClick={() => setOmittedYearView("2026")}
              className={`px-3 py-1.5 rounded-md font-semibold cursor-pointer ${
                omittedYearView === "2026"
                  ? "bg-[#F97316] text-white"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              Detalle Omitido 2026
            </button>
            <button
              onClick={() => setOmittedYearView("2025")}
              className={`px-3 py-1.5 rounded-md font-semibold cursor-pointer ${
                omittedYearView === "2025"
                  ? "bg-[#EAB308] text-[#0B2545]"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              Detalle Omitido 2025
            </button>
          </div>
        </div>

        {/* Reconciliation Strip: Solo Planes + Omitidos = Total Exacto PDF */}
        <div className="grid grid-cols-1 lg:grid-cols-2 divide-y lg:divide-y-0 lg:divide-x divide-slate-200 bg-slate-50/70 border-b border-slate-200">
          <div className="p-4 sm:px-5">
            <div className="flex items-center justify-between text-xs font-bold text-[#A16207] uppercase tracking-wider mb-2">
              <span className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-xs bg-[#FACC15] border border-[#CA8A04] inline-block" />
                Cuadre Total PDF 2025
              </span>
              <span className="tabular-nums text-slate-500">
                {fmtInt(data.summary2025.fullPdfLines)} líneas ·{" "}
                {fmtInt(data.summary2025.fullPdfQty)} uds
              </span>
            </div>
            <div className="grid grid-cols-3 gap-3 text-xs tabular-nums">
              <div>
                <div className="text-slate-500">Solo Planes</div>
                <div className="font-bold text-[#0B2545] text-sm">
                  {fmtMoney(data.summary2025.plansRevenue)}
                </div>
                <div className="text-[11px] text-slate-500">
                  Base {fmtMoney(data.summary2025.plansBase)}
                </div>
              </div>
              <div>
                <div className="text-slate-500">Omitidos (No Plan)</div>
                <div className="font-bold text-[#A16207] text-sm">
                  {fmtMoney(data.summary2025.omittedRevenue)}
                </div>
                <div className="text-[11px] text-slate-500">
                  Base {fmtMoney(data.summary2025.omittedBase)}
                </div>
              </div>
              <div>
                <div className="text-slate-500">Total PDF 2025</div>
                <div className="font-extrabold text-slate-900 text-sm">
                  {fmtMoney(data.summary2025.fullPdfRevenue)}
                </div>
                <div className="text-[11px] text-slate-500">
                  Base {fmtMoney(data.summary2025.fullPdfBase)}
                </div>
              </div>
            </div>
          </div>

          <div className="p-4 sm:px-5">
            <div className="flex items-center justify-between text-xs font-bold text-[#C2410C] uppercase tracking-wider mb-2">
              <span className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-xs bg-[#F97316] border border-[#C2410C] inline-block" />
                Cuadre Total PDF 2026 (al 14/12)
              </span>
              <span className="tabular-nums text-slate-500">
                {fmtInt(data.summary2026.fullPdfLines)} líneas ·{" "}
                {fmtInt(data.summary2026.fullPdfQty)} uds
              </span>
            </div>
            <div className="grid grid-cols-3 gap-3 text-xs tabular-nums">
              <div>
                <div className="text-slate-500">Solo Planes</div>
                <div className="font-bold text-[#0B2545] text-sm">
                  {fmtMoney(data.summary2026.plansRevenue)}
                </div>
                <div className="text-[11px] text-slate-500">
                  Base {fmtMoney(data.summary2026.plansBase)}
                </div>
              </div>
              <div>
                <div className="text-slate-500">Omitidos (No Plan)</div>
                <div className="font-bold text-[#C2410C] text-sm">
                  {fmtMoney(data.summary2026.omittedRevenue)}
                </div>
                <div className="text-[11px] text-slate-500">
                  Base {fmtMoney(data.summary2026.omittedBase)}
                </div>
              </div>
              <div>
                <div className="text-slate-500">Total PDF 2026</div>
                <div className="font-extrabold text-slate-900 text-sm">
                  {fmtMoney(data.summary2026.fullPdfRevenue)}
                </div>
                <div className="text-[11px] text-slate-500">
                  Base {fmtMoney(data.summary2026.fullPdfBase)}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Chart comparing Omitted Billing 2025 vs 2026 + Structured Concept Breakdown Cards (NO TABLES) */}
        <div className="grid grid-cols-1 xl:grid-cols-12 divide-y xl:divide-y-0 xl:divide-x divide-slate-200">
          {/* Omitted Comparative Bar Chart */}
          <div className="xl:col-span-5 p-5">
            <div className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-1">
              Comparativo Facturación Omitida (2025 vs 2026)
            </div>
            <p className="text-xs text-slate-500 mb-4">
              En 2026 la facturación fuera de planes creció a{" "}
              <strong className="text-[#C2410C] tabular-nums">
                {fmtMoney(data.omitted2026.totalRevenue)}
              </strong>{" "}
              c/IVA (principalmente por Firmas Electrónicas PFX y Módulos Adicionales).
            </p>
            <div className="h-[260px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={omittedChartData}
                  margin={{ top: 8, right: 12, left: 4, bottom: 4 }}
                  barGap={6}
                >
                  <CartesianGrid
                    strokeDasharray="3 3"
                    vertical={false}
                    stroke="#E2E8F0"
                  />
                  <XAxis
                    dataKey="label"
                    tick={{ fill: "#475569", fontSize: 11, fontWeight: 600 }}
                    axisLine={{ stroke: "#CBD5E1" }}
                    tickLine={false}
                  />
                  <YAxis
                    tick={{ fill: "#64748B", fontSize: 11 }}
                    axisLine={false}
                    tickLine={false}
                    tickFormatter={formatAxisMetric}
                    width={54}
                  />
                  <Tooltip
                    formatter={(val: number, name: string) => [
                      formatMetric(val),
                      name,
                    ]}
                  />
                  <Legend wrapperStyle={{ fontSize: "11px" }} />
                  <Bar
                    dataKey="v2025"
                    name="Omitidos 2025 (Amarillo)"
                    fill={COLOR_2025_BAR}
                    radius={[4, 4, 0, 0]}
                    maxBarSize={32}
                  />
                  <Bar
                    dataKey="v2026"
                    name="Omitidos 2026 (Naranja)"
                    fill={COLOR_2026_BAR}
                    radius={[4, 4, 0, 0]}
                    maxBarSize={32}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Concept-by-Concept Breakdown List (Clean visual bars, zero HTML tables) */}
          <div className="xl:col-span-7 p-5 space-y-5">
            <div className="flex items-center justify-between">
              <div className="text-xs font-bold uppercase tracking-wider text-[#0B2545]">
                Desglose Detallado de Valores Omitidos — Año {omittedYearView}
              </div>
              <div className="text-xs font-bold tabular-nums text-slate-700">
                Total Omitido:{" "}
                <span
                  className={
                    omittedYearView === "2026"
                      ? "text-[#C2410C]"
                      : "text-[#A16207]"
                  }
                >
                  {fmtMoney(activeOmittedYear.totalRevenue)} c/IVA
                </span>{" "}
                <span className="text-slate-400 font-normal">
                  (Base {fmtMoney(activeOmittedYear.totalBase)} ·{" "}
                  {fmtInt(activeOmittedYear.totalCount)} reg.)
                </span>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {activeOmittedYear.categories.map((cat) => (
                <div
                  key={cat.key}
                  className="border border-slate-200 rounded-lg p-3.5 bg-slate-50/50 flex flex-col"
                >
                  <div className="text-xs font-bold text-[#0B2545]">
                    {cat.label}
                  </div>
                  <div className="mt-1 flex items-baseline justify-between gap-2 tabular-nums">
                    <span
                      className={`text-base font-extrabold ${
                        omittedYearView === "2026"
                          ? "text-[#C2410C]"
                          : "text-[#A16207]"
                      }`}
                    >
                      {fmtMoney(cat.revenue)}
                    </span>
                    <span className="text-[11px] text-slate-500">
                      Base {fmtMoney(cat.base)}
                    </span>
                  </div>
                  <div className="text-[11px] text-slate-500 mb-3 tabular-nums">
                    {fmtInt(cat.count)} líneas · {fmtInt(cat.qty)} uds
                  </div>

                  <div className="space-y-2.5 pt-2.5 border-t border-slate-200/80 flex-1">
                    {cat.items.map((item) => {
                      const pct =
                        cat.revenue > 0
                          ? Math.min(100, (item.revenue / cat.revenue) * 100)
                          : 0;
                      return (
                        <div key={item.concept} className="text-[11px]">
                          <div className="flex items-start justify-between gap-2">
                            <span className="font-medium text-slate-700 leading-tight">
                              {item.concept}
                            </span>
                            <span className="font-bold text-slate-900 tabular-nums shrink-0">
                              {fmtMoney(item.revenue)}
                            </span>
                          </div>
                          <div className="mt-1 h-1.5 w-full bg-slate-200/70 rounded-full overflow-hidden">
                            <div
                              className="h-full rounded-full"
                              style={{
                                width: `${pct}%`,
                                backgroundColor:
                                  omittedYearView === "2026"
                                    ? COLOR_2026_BAR
                                    : COLOR_2025_LINE,
                              }}
                            />
                          </div>
                          <div className="mt-0.5 flex justify-between text-[10px] text-slate-500 tabular-nums">
                            <span>
                              {fmtInt(item.count)} ventas ({fmtInt(item.qty)} uds)
                            </span>
                            <span>Base {fmtMoney(item.base)}</span>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
