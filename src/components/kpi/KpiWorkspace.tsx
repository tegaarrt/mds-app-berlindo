// "use client";

// import React, { useEffect, useMemo, useState } from "react";
// import Link from "next/link";
// import {
//   ArrowLeft,
//   Factory,
//   Eye,
//   EyeOff,
//   RotateCcw,
//   FileSpreadsheet,
//   ChevronDown,
//   ChevronUp,
//   Calculator,
//   ShieldAlert,
//   Award,
//   Truck,
//   Coins,
//   Users,
//   Hash,
// } from "lucide-react";
// import {
//   ResponsiveContainer,
//   AreaChart,
//   Area,
//   BarChart,
//   Bar,
//   ComposedChart,
//   Line,
//   XAxis,
//   YAxis,
//   CartesianGrid,
//   Tooltip,
//   Legend,
//   LabelList,
//   ReferenceLine,
// } from "recharts";
// import {
//   MONTHS,
//   KpiInputData,
//   MonthlyValues,
//   SAMPLE_KPI_2026,
//   computeKpi,
//   createEmptyKpiData,
//   formatNumber,
// } from "@/lib/kpi-data";

// /* ============================================================================
// - [1] PUSAT PENGATURAN WARNA (EDIT WARNA DI SINI AGAR LEBIH MUDAH)
// - ============================================================================ */
// const THEME_COLORS = {
//   // Background kartu di belakang chart (Biru Muda)
//   chartCardBg: "#EFF6FF",       // Bisa diganti misal: #E0F2FE (sky) atau #DBEAFE (biru sedikit lebih pekat)
//   chartCardBorder: "#BFDBFE",   // Warna garis pinggir kartu chart
//   gridLine: "#CBD5E1",          // Warna garis putus-putus horizontal di dalam chart
//   axisText: "#475569",          // Warna teks sumbu X (Jan-Dec) dan sumbu Y

//   // Warna Chart Section 1: Safety
//   safetyWorkAcc: "#E11D48",     // Garis Akumulasi Kecelakaan Kerja
//   safetyCommAcc: "#D97706",     // Garis Akumulasi Commuter Accident
//   safetyNearAcc: "#0284C7",     // Garis Akumulasi Near Miss
//   safetyIncident: "#2563EB",    // Garis Kejadian Bulanan

//   // Warna Chart Section 2: Quality
//   claimBar: "#F59E0B",          // Batang Kejadian Customer Claim
//   claimLine: "#E11D48",         // Garis Qty Part Customer Claim
//   defectBar: "#3B82F6",         // Batang Kejadian Defect Internal
//   defectLine: "#D97706",        // Garis Qty Part Defect Internal
//   ngPartBar: "#F43F5E",         // Batang NG Part (Kg)
//   ngLongpipeBar: "#F59E0B",     // Batang NG Longpipe (Kg)
//   ngTotalLine: "#15283F",       // Garis Total Berat NG (Kg)

//   // Warna Chart Section 3: Delivery (disesuaikan dengan style kamu)
//   lengthWeldBar: "#F5C2E7",     // Batang bawah: Length Proses Weld
//   lengthLongpipeBar: "#D9F99D", // Batang atas: Length LongPipe
//   lengthTotalLine: "#B45309",   // Garis: Total Length
//   finishAssyBar: "#059669",     // Batang kiri: Finish Comp ASSY
//   subAssyBar: "#EAB308",        // Batang kanan: Sub ASSY

//   // Warna Chart Section 4: Cost
//   kaizenBar: "#2563EB",         // Batang Qty Kaizen 
//   costAmountLine: "#10B981",    // Garis Amount (Rp)

//   // Warna Chart Section 5: Man Power
//   mpTargetBar: "#94A3B8",       // Batang Target Attendance
//   mpAchieveBar: "#2563EB",      // Batang Achievement Aktual
// };

// type SectionKey = "safety" | "quality" | "delivery" | "cost" | "manpower";

// interface KpiWorkspaceProps {
//   plantSlug: string;
//   plantName: string;
// }

// /* ============================================================================
// - [2] FUNGSI BANTU FORMAT ANGKA (M = Juta, k = Ribu, Persen, Total, Rata-rata)
// - ============================================================================ */
// function compactAxis(val: number): string {
//   const abs = Math.abs(val);
//   if (abs >= 1_000_000_000) return `${(val / 1_000_000_000).toFixed(1)}B`;
//   if (abs >= 1_000_000) return `${(val / 1_000_000).toFixed(1)}M`;
//   if (abs >= 1_000) return `${(val / 1_000).toFixed(0)}k`;
//   return String(val);
// }

// function formatCompactPill(num: number): string {
//   const abs = Math.abs(num);
//   if (abs >= 1_000_000_000) return `${(num / 1_000_000_000).toFixed(1)}B`;
//   if (abs >= 1_000_000) return `${(num / 1_000_000).toFixed(1)}M`;
//   if (abs >= 1_000) return `${(num / 1_000).toFixed(0)}k`;
//   return Number.isInteger(num) ? String(num) : num.toFixed(1);
// }

// function formatPctPill(num: number): string {
//   return `${num.toFixed(1)}%`;
// }

// function sumArray(arr: number[]): number {
//   return arr.reduce((acc, v) => acc + (Number.isFinite(v) ? v : 0), 0);
// }

// function avgNonZero(arr: number[]): number {
//   const valid = arr.filter((v) => Number.isFinite(v) && v > 0);
//   if (valid.length === 0) return 0;
//   return valid.reduce((a, b) => a + b, 0) / valid.length;
// }

// /* ============================================================================
// - [3] KOMPONEN KOTAK ANGKA MINI DI ATAS PUCUK GRAFIK (PILL LABEL)
// - ============================================================================ */
// interface PillLabelOptions {
//   fill?: string;
//   stroke?: string;
//   textColor?: string;
//   formatter?: (val: number) => string;
//   fontSize?: number;
//   offsetY?: number;
// }

// function createPillLabel({
//   fill = "#FFFFFF",
//   stroke = "#CBD5E1",
//   textColor = "#0F172A",
//   formatter = formatCompactPill,
//   fontSize = 9,
//   offsetY = 0,
// }: PillLabelOptions = {}) {
//   return function PillLabel(props: {
//     x?: unknown;
//     y?: unknown;
//     width?: unknown;
//     value?: unknown;
//   }) {
//     const { x, y, width, value } = props;
//     if (value === null || value === undefined || value === "") return null;
//     const num = Number(value);
//     if (!Number.isFinite(num) || num === 0) return null;

//     const text = formatter(num);
//     if (!text) return null;

//     const nx = Number(x ?? 0);
//     const ny = Number(y ?? 0);
//     const nw = Number(width ?? 0);
//     const cx = nw > 0 ? nx + nw / 2 : nx;

//     const boxH = fontSize + 7;
//     const boxW = Math.max(20, text.length * (fontSize * 0.62) + 8);
//     const rx = cx - boxW / 2;
//     const ry = ny - boxH - 6 + offsetY;

//     return (
//       <g pointerEvents="none">
//         <rect
//           x={rx}
//           y={ry}
//           width={boxW}
//           height={boxH}
//           rx={4}
//           ry={4}
//           fill={fill}
//           stroke={stroke}
//           strokeWidth={1}
//         />
//         <text
//           x={cx}
//           y={ry + boxH / 2 + 0.5}
//           textAnchor="middle"
//           dominantBaseline="central"
//           fill={textColor}
//           fontSize={fontSize}
//           fontWeight={700}
//           fontFamily="ui-monospace, SFMono-Regular, Menlo, monospace"
//         >
//           {text}
//         </text>
//       </g>
//     );
//   };
// }

// /* ============================================================================
// - [4] KOMPONEN TOOLTIP (MUNCUL SAAT KURSOR DIARAHKAN KE GRAFIK)
// - ============================================================================ */
// interface TooltipEntry {
//   name?: string;
//   value?: number | string | null;
//   color?: string;
// }

// interface CustomTooltipProps {
//   active?: boolean;
//   payload?: TooltipEntry[];
//   label?: string;
//   prefix?: string;
//   suffix?: string;
//   decimals?: number;
// }

// function CustomTooltip({
//   active,
//   payload,
//   label,
//   prefix = "",
//   suffix = "",
//   decimals = 0,
// }: CustomTooltipProps) {
//   if (!active || !payload || payload.length === 0) return null;

//   return (
//     <div className="min-w-[150px] rounded-xl border border-slate-700/60 bg-[#0F172A]/95 px-3.5 py-2.5 text-xs text-white shadow-lg backdrop-blur-xs">
//       <p className="mb-1.5 border-b border-white/10 pb-1 font-semibold text-slate-300">
//         Bulan {label}
//       </p>
//       <div className="space-y-1">
//         {payload.map((entry, idx) => {
//           if (entry.value === null || entry.value === undefined) return null;
//           const num = Number(entry.value);
//           return (
//             <div key={idx} className="flex items-center justify-between gap-4">
//               <span className="flex items-center gap-1.5 text-slate-300">
//                 <span
//                   className="h-2 w-2 rounded-full"
//                   style={{ backgroundColor: entry.color ?? "#38BDF8" }}
//                 />
//                 {entry.name}
//               </span>
//               <span className="font-mono font-semibold text-white">
//                 {prefix}
//                 {formatNumber(num, decimals)}
//                 {suffix}
//               </span>
//             </div>
//           );
//         })}
//       </div>
//     </div>
//   );
// }

// /* ============================================================================
// - [5] KOMPONEN TABEL INPUT ALA EXCEL (PUTIH = INPUT, BIRU fx = RUMUS OTOMATIS)
// - ============================================================================ */
// interface EditableRowDef {
//   type: "input";
//   label: string;
//   field: keyof KpiInputData;
//   step?: string;
// }

// interface FormulaRowDef {
//   type: "formula";
//   label: string;
//   values: number[];
//   decimals?: number;
//   hint?: string;
// }

// type TableRowDef = EditableRowDef | FormulaRowDef;

// function KpiTable({
//   title,
//   rows,
//   data,
//   onChange,
// }: {
//   title: string;
//   rows: TableRowDef[];
//   data: KpiInputData;
//   onChange: (field: keyof KpiInputData, monthIdx: number, value: number) => void;
// }) {
//   return (
//     <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xs">
//       <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 bg-slate-50/80 px-3.5 py-2">
//         <span className="text-xs font-semibold text-[#15283F]">{title}</span>
//         <span className="text-[11px] text-[#64748B]">
//           Putih = Input Manual · Biru (fx) = Rumus Otomatis
//         </span>
//       </div>
//       <div className="overflow-x-auto">
//         <table className="w-full min-w-[820px] border-collapse text-xs">
//           <thead>
//             <tr className="bg-[#15283F] text-white">
//               <th className="sticky left-0 z-10 w-36 bg-[#15283F] px-3 py-2 text-left text-[11px] font-semibold sm:w-52 sm:text-xs">
//                 Parameter
//               </th>
//               {MONTHS.map((m) => (
//                 <th key={m} className="px-2 py-2 text-right font-semibold">
//                   {m}
//                 </th>
//               ))}
//             </tr>
//           </thead>
//           <tbody className="divide-y divide-slate-200">
//             {rows.map((row) => {
//               if (row.type === "formula") {
//                 return (
//                   <tr key={row.label} className="bg-blue-50/60">
//                     <td className="sticky left-0 z-10 bg-blue-50/95 px-3 py-2 text-[11px] font-medium text-[#15283F] sm:text-xs">
//                       <div className="flex items-center gap-1.5">
//                         <span className="shrink-0 rounded bg-[#2563EB]/15 px-1.5 py-0.5 font-mono text-[10px] font-bold text-[#2563EB]">
//                           fx
//                         </span>
//                         <span className="truncate" title={row.hint ?? row.label}>
//                           {row.label}
//                         </span>
//                       </div>
//                     </td>
//                     {row.values.map((val, idx) => (
//                       <td
//                         key={idx}
//                         className="px-2 py-2 text-right font-mono text-[11px] font-semibold text-[#15283F] sm:text-xs"
//                       >
//                         {formatNumber(val, row.decimals ?? 0)}
//                       </td>
//                     ))}
//                   </tr>
//                 );
//               }

//               const currentValues = data[row.field];
//               return (
//                 <tr key={row.label} className="bg-white hover:bg-slate-50/70">
//                   <td className="sticky left-0 z-10 bg-white px-3 py-1.5 text-[11px] font-medium text-[#0F172A] sm:text-xs">
//                     <span className="block truncate" title={row.label}>
//                       {row.label}
//                     </span>
//                   </td>
//                   {currentValues.map((val, idx) => (
//                     <td key={idx} className="p-1">
//                       <input
//                         type="number"
//                         step={row.step ?? "any"}
//                         value={Number.isFinite(val) ? val : 0}
//                         onChange={(e) => {
//                           const parsed = parseFloat(e.target.value);
//                           onChange(
//                             row.field,
//                             idx,
//                             Number.isFinite(parsed) ? parsed : 0
//                           );
//                         }}
//                         className="w-full min-w-[58px] rounded-md border border-slate-200 bg-white px-1.5 py-1 text-right font-mono text-[11px] text-[#0F172A] focus:border-[#2563EB] focus:ring-1 focus:ring-[#2563EB] focus:outline-none sm:text-xs"
//                       />
//                     </td>
//                   ))}
//                 </tr>
//               );
//             })}
//           </tbody>
//         </table>
//       </div>
//     </div>
//   );
// }

// /* ============================================================================
// - [6] KARTU PEMBUNGKUS GRAFIK (BACKGROUND BIRU MUDA ADA DI SINI)
// - ============================================================================ */
// function ChartCard({
//   title,
//   subtitle,
//   badgeLabel,
//   badgeValue,
//   badgeTone = "blue",
//   children,
// }: {
//   title: string;
//   subtitle?: string;
//   badgeLabel?: string;
//   badgeValue?: string;
//   badgeTone?: "blue" | "rose" | "amber" | "emerald" | "slate";
//   children: React.ReactNode;
// }) {
//   // Warna kotak ringkasan angka (Total YTD / Rata-rata) di pojok kanan atas kartu
//   const toneClass: Record<string, string> = {
//     blue: "bg-white text-[#2563EB] border-blue-200",
//     rose: "bg-white text-rose-600 border-rose-200",
//     amber: "bg-white text-amber-700 border-amber-200",
//     emerald: "bg-white text-emerald-700 border-emerald-200",
//     slate: "bg-white text-slate-700 border-slate-200",
//   };

//   return (
//     <div
//       className="flex flex-col rounded-2xl border p-4 shadow-xs transition-shadow hover:shadow-md sm:p-5"
//       style={{
//         backgroundColor: THEME_COLORS.chartCardBg,
//         borderColor: THEME_COLORS.chartCardBorder,
//       }}
//     >
//       {/* Header Kartu: Judul + Badge Total */}
//       <div className="mb-3 flex items-start justify-between gap-3">
//         <div className="min-w-0">
//           <h4 className="truncate text-sm font-bold text-[#0F172A]">{title}</h4>
//           {subtitle && (
//             <p className="mt-0.5 text-[11px] text-[#475569]">{subtitle}</p>
//           )}
//         </div>
//         {badgeValue && (
//           <div
//             className={`shrink-0 rounded-lg border px-2.5 py-1 text-right shadow-2xs ${toneClass[badgeTone]}`}
//           >
//             {badgeLabel && (
//               <p className="text-[9px] font-semibold tracking-wider uppercase opacity-80">
//                 {badgeLabel}
//               </p>
//             )}
//             <p className="font-mono text-xs font-bold leading-tight">
//               {badgeValue}
//             </p>
//           </div>
//         )}
//       </div>

//       {/* Area Grafik (ubah h-64 sm:h-72 jika ingin grafik lebih tinggi/pendek) */}
//       <div className="h-64 w-full sm:h-72">{children}</div>
//     </div>
//   );
// }

// /* ============================================================================
// - [7] KOMPONEN UTAMA HALAMAN KPI WORKSPACE
// - ============================================================================ */
// export function KpiWorkspace({ plantSlug, plantName }: KpiWorkspaceProps) {
//   const [year, setYear] = useState("2026");
//   const [data, setData] = useState<KpiInputData>(SAMPLE_KPI_2026);
//   const [hydrated, setHydrated] = useState(false);
//   const [activeFilter, setActiveFilter] = useState<"all" | SectionKey>("all");
//   const [chartsOnlyMode, setChartsOnlyMode] = useState(false);
//   const [showDataLabels, setShowDataLabels] = useState(true);
//   const [openTables, setOpenTables] = useState<Record<SectionKey, boolean>>({
//     safety: true,
//     quality: true,
//     delivery: true,
//     cost: true,
//     manpower: true,
//   });

//   // Kunci penyimpanan otomatis di browser (localStorage) per Plant & Tahun
//   const storageKey = `mds_kpi_${plantSlug}_${year}`;

//   useEffect(() => {
//     setHydrated(false);
//     try {
//       const saved = localStorage.getItem(storageKey);
//       if (saved) {
//         setData(JSON.parse(saved) as KpiInputData);
//       } else {
//         setData(year === "2026" ? SAMPLE_KPI_2026 : createEmptyKpiData());
//       }
//     } catch {
//       setData(createEmptyKpiData());
//     } finally {
//       setHydrated(true);
//     }
//   }, [storageKey, year]);

//   useEffect(() => {
//     if (!hydrated) return;
//     try {
//       localStorage.setItem(storageKey, JSON.stringify(data));
//     } catch {
//       // Abaikan jika penyimpanan browser penuh
//     }
//   }, [data, hydrated, storageKey]);

//   // Hitung seluruh baris rumus otomatis
//   const computed = useMemo(() => computeKpi(data), [data]);

//   const handleCellChange = (
//     field: keyof KpiInputData,
//     monthIdx: number,
//     value: number
//   ) => {
//     setData((prev) => {
//       const nextArr = [...prev[field]] as MonthlyValues;
//       nextArr[monthIdx] = value;
//       return { ...prev, [field]: nextArr };
//     });
//   };

//   const toggleSectionTable = (key: SectionKey) => {
//     setChartsOnlyMode(false);
//     setOpenTables((prev) => ({ ...prev, [key]: !prev[key] }));
//   };

//   const toggleAllChartsOnly = () => {
//     setChartsOnlyMode((prev) => {
//       const next = !prev;
//       setOpenTables({
//         safety: !next,
//         quality: !next,
//         delivery: !next,
//         cost: !next,
//         manpower: !next,
//       });
//       return next;
//     });
//   };

//   /* --- [7A] DATA UNTUK MASING-MASING GRAFIK (JAN–DEC) --- */
//   const safetyWorkData = MONTHS.map((m, i) => ({
//     month: m,
//     Kejadian: data.workAccident[i],
//     Akumulasi: computed.workAccidentAcc[i],
//   }));

//   const safetyCommuterData = MONTHS.map((m, i) => ({
//     month: m,
//     Kejadian: data.commuterAccident[i],
//     Akumulasi: computed.commuterAccidentAcc[i],
//   }));

//   const safetyNearMissData = MONTHS.map((m, i) => ({
//     month: m,
//     Kejadian: data.nearMiss[i],
//     Akumulasi: computed.nearMissAcc[i],
//   }));

//   const qualityClaimData = MONTHS.map((m, i) => ({
//     month: m,
//     Kejadian: data.customerClaimCount[i],
//     "Qty Part": data.customerClaimQty[i],
//   }));

//   const qualityDefectData = MONTHS.map((m, i) => ({
//     month: m,
//     Kejadian: data.defectInternalCount[i],
//     "Qty Part": data.defectInternalQty[i],
//   }));

//   const qualityNgData = MONTHS.map((m, i) => ({
//     month: m,
//     "NG Part (Kg)": data.totalNgPartKg[i],
//     "NG Longpipe (Kg)": data.totalNgLongpipeKg[i],
//     "Total NG (Kg)": computed.totalBeratNgAllKg[i],
//   }));

//   const deliveryLengthData = MONTHS.map((m, i) => ({
//     month: m,
//     "Length Weld": computed.lengthProsesWeldMm[i],
//     "Length LongPipe": data.lengthLongpipeMm[i],
//     "Total Length": data.totalLengthMm[i],
//   }));

//   const deliveryPcsData = MONTHS.map((m, i) => ({
//     month: m,
//     "Finish Comp ASSY": data.finishCompAssyPcs[i],
//     "Sub ASSY": data.subAssyPcs[i],
//   }));

//   const costData = MONTHS.map((m, i) => ({
//     month: m,
//     "Qty Kaizen": data.qtyKaizen[i],
//     Amount: data.costAmount[i],
//   }));

//   const mpData = MONTHS.map((m, i) => ({
//     month: m,
//     "Target Attendance":
//       data.attendanceRatioPct[i] > 0 ? data.attendanceRatioPct[i] : null,
//     Achievement:
//       data.achievementRatioPct[i] > 0 ? data.achievementRatioPct[i] : null,
//   }));

//   // Skala otomatis sumbu Y grafik Man Power agar selisih tipis (misal 98.8% vs 99.8%) terlihat jelas
//   const mpActiveValues = [
//     ...data.attendanceRatioPct,
//     ...data.achievementRatioPct,
//   ].filter((v) => v > 0);
//   const mpMinVal =
//     mpActiveValues.length > 0 ? Math.min(...mpActiveValues) : 95;
//   const mpDomainMin = mpMinVal >= 90 ? Math.max(0, Math.floor(mpMinVal - 2)) : 0;

//   /* --- [7B] RINGKASAN ANGKA TOTAL YTD UNTUK BADGE KARTU --- */
//   const totalWorkAcc = sumArray(data.workAccident);
//   const totalCommuterAcc = sumArray(data.commuterAccident);
//   const totalNearMiss = sumArray(data.nearMiss);
//   const totalClaimQty = sumArray(data.customerClaimQty);
//   const totalDefectQty = sumArray(data.defectInternalQty);
//   const totalNgKg = sumArray(computed.totalBeratNgAllKg);
//   const totalLengthMm = sumArray(data.totalLengthMm);
//   const totalPcsAll = sumArray(computed.produksiPcs);
//   const totalCostSaving = sumArray(data.costAmount);
//   const avgAchievement = avgNonZero(data.achievementRatioPct);

//   /* --- [7C] PRESET WARNA KOTAK ANGKA MINI (PILL LABELS) --- */
//   const rosePill = useMemo(
//     () =>
//       createPillLabel({
//         fill: "#FFFFFF",
//         stroke: "#FDA4AF",
//         textColor: "#BE123C",
//       }),
//     []
//   );
//   const amberPill = useMemo(
//     () =>
//       createPillLabel({
//         fill: "#FFFFFF",
//         stroke: "#FCD34D",
//         textColor: "#B45309",
//       }),
//     []
//   );
//   const bluePill = useMemo(
//     () =>
//       createPillLabel({
//         fill: "#FFFFFF",
//         stroke: "#93C5FD",
//         textColor: "#1D4ED8",
//       }),
//     []
//   );
//   const navyPill = useMemo(
//     () =>
//       createPillLabel({
//         fill: "#FFFFFF",
//         stroke: "#94A3B8",
//         textColor: "#0F172A",
//       }),
//     []
//   );
//   const emeraldPill = useMemo(
//     () =>
//       createPillLabel({
//         fill: "#FFFFFF",
//         stroke: "#6EE7B7",
//         textColor: "#047857",
//       }),
//     []
//   );
//   // Khusus Production Chart (2 batang bersebelahan): posisi atas-bawah dibedakan agar tidak tumpang tindih
//   const emeraldMicroPill = useMemo(
//     () =>
//       createPillLabel({
//         fill: "#FFFFFF",
//         stroke: "#6EE7B7",
//         textColor: "#047857",
//         fontSize: 8,
//         offsetY: -16,
//       }),
//     []
//   );
//   const yellowMicroPill = useMemo(
//     () =>
//       createPillLabel({
//         fill: "#FFFFFF",
//         stroke: "#FACC15",
//         textColor: "#854D0E",
//         fontSize: 8,
//         offsetY: 2,
//       }),
//     []
//   );
//   const pctPill = useMemo(
//     () =>
//       createPillLabel({
//         fill: "#FFFFFF",
//         stroke: "#93C5FD",
//         textColor: "#1E40AF",
//         formatter: formatPctPill,
//         fontSize: 8.5,
//       }),
//     []
//   );

//   const showSection = (key: SectionKey) =>
//     activeFilter === "all" || activeFilter === key;

//   const isTableVisible = (key: SectionKey) => !chartsOnlyMode && openTables[key];

//   // Style teks sumbu: compactAxisTick dipakai di grafik 3-kolom agar 12 bulan tidak saling berhimpit
//   const axisTick = { fontSize: 10, fill: THEME_COLORS.axisText };
//   const compactAxisTick = { fontSize: 9, fill: THEME_COLORS.axisText };
//   const legendStyle = { fontSize: 11, paddingTop: 8 };

//   return (
//     <div className="mx-auto max-w-7xl space-y-6">
//       {/* ==================== HEADER ATAS & TOMBOL KONTROL ==================== */}
//       <div className="flex flex-col justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-4 shadow-xs sm:flex-row sm:items-center sm:px-6">
//         <div className="flex items-center gap-3">
//           <Link
//             href="/"
//             className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-slate-200 text-[#0F172A] transition-colors hover:bg-slate-50"
//             title="Kembali"
//           >
//             <ArrowLeft className="h-4 w-4" />
//           </Link>
//           <div>
//             <div className="flex flex-wrap items-center gap-2">
//               <h2 className="text-base font-bold text-[#0F172A] sm:text-lg">
//                 KPI Produksi (SQDCM)
//               </h2>
//               <span className="inline-flex items-center gap-1 rounded-md bg-[#15283F] px-2 py-0.5 text-xs font-medium text-white">
//                 <Factory className="h-3 w-3" />
//                 {plantName}
//               </span>
//               <span className="rounded-md bg-blue-50 px-2 py-0.5 text-xs font-semibold text-[#2563EB]">
//                 5 Section · 10 Grafik
//               </span>
//             </div>
//             <p className="text-xs text-[#64748B]">
//             </p>
//           </div>
//         </div>

//         {/* Tombol Tahun, Toggle Angka, Mode Grafik Saja, Data Contoh, Reset */}
//         <div className="flex flex-wrap items-center gap-2">
//           <select
//             value={year}
//             onChange={(e) => setYear(e.target.value)}
//             className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-[#0F172A] focus:border-[#2563EB] focus:outline-none"
//           >
//             <option value="2025">Tahun 2025</option>
//             <option value="2026">Tahun 2026</option>
//             <option value="2027">Tahun 2027</option>
//           </select>

//           <button
//             type="button"
//             onClick={() => setShowDataLabels((prev) => !prev)}
//             className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-2 text-xs font-semibold transition-colors ${
//               showDataLabels
//                 ? "border-[#2563EB] bg-blue-50 text-[#2563EB]"
//                 : "border-slate-200 bg-white text-[#64748B] hover:bg-slate-50 hover:text-[#0F172A]"
//             }`}
//             title="Tampilkan atau sembunyikan kotak angka di atas titik grafik"
//           >
//             <Hash className="h-3.5 w-3.5" />
//             Angka Grafik: {showDataLabels ? "ON" : "OFF"}
//           </button>

//           <button
//             type="button"
//             onClick={toggleAllChartsOnly}
//             className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors ${
//               chartsOnlyMode
//                 ? "bg-[#2563EB] text-white hover:bg-[#1D4ED8]"
//                 : "bg-[#15283F] text-white hover:bg-[#1E3A5F]"
//             }`}
//           >
//             {chartsOnlyMode ? (
//               <>
//                 <Eye className="h-3.5 w-3.5" />
//                 Tampilkan Tabel
//               </>
//             ) : (
//               <>
//                 <EyeOff className="h-3.5 w-3.5" />
//                 Mode Grafik Saja
//               </>
//             )}
//           </button>

//           <button
//             type="button"
//             onClick={() => setData(SAMPLE_KPI_2026)}
//             className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-[#0F172A] hover:bg-slate-50"
//             title="Isi dengan data contoh Excel 2026"
//           >
//             <FileSpreadsheet className="h-3.5 w-3.5 text-[#16A34A]" />
//             Data Contoh
//           </button>

//           <button
//             type="button"
//             onClick={() => setData(createEmptyKpiData())}
//             className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-[#DC2626] hover:bg-red-50"
//             title="Kosongkan semua angka"
//           >
//             <RotateCcw className="h-3.5 w-3.5" />
//             Reset
//           </button>
//         </div>
//       </div>

//       {/* ==================== TAB FILTER 5 SECTION (SQDCM) ==================== */}
//       <div className="flex flex-wrap items-center gap-2">
//         {(
//           [
//             { key: "all", label: "Semua Section (5)" },
//             { key: "safety", label: "1. Safety" },
//             { key: "quality", label: "2. Quality" },
//             { key: "delivery", label: "3. Delivery" },
//             { key: "cost", label: "4. Cost" },
//             { key: "manpower", label: "5. Man Power" },
//           ] as const
//         ).map((tab) => (
//           <button
//             key={tab.key}
//             type="button"
//             onClick={() => setActiveFilter(tab.key)}
//             className={`rounded-lg px-3.5 py-1.5 text-xs font-semibold transition-colors ${
//               activeFilter === tab.key
//                 ? "bg-[#2563EB] text-white shadow-xs"
//                 : "border border-slate-200 bg-white text-[#64748B] hover:text-[#0F172A]"
//             }`}
//           >
//             {tab.label}
//           </button>
//         ))}
//       </div>

//       {/* ========================================================================
// - SECTION 1: SAFETY (3 GRAFIK: Kecelakaan Kerja, Commuter, Near Miss)
// - ======================================================================== */}
//       {showSection("safety") && (
//         <section className="space-y-4 rounded-2xl border border-slate-200/80 bg-white p-4 sm:p-5">
//           {/* Header Section 1 */}
//           <div className="flex flex-wrap items-center justify-between gap-2">
//             <div className="flex items-center gap-2.5">
//               <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#15283F] text-white">
//                 <ShieldAlert className="h-4 w-4" />
//               </div>
//               <div>
//                 <h3 className="text-sm font-bold text-[#15283F] sm:text-base">
//                   1. Safety
//                 </h3>
//                 <p className="text-xs text-[#64748B]">
//                   Tren insiden bulanan & akumulasi tahun berjalan (YTD)
//                 </p>
//               </div>
//             </div>
//             <button
//               type="button"
//               onClick={() => toggleSectionTable("safety")}
//               className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-[#15283F] hover:bg-slate-50"
//             >
//               {isTableVisible("safety") ? (
//                 <>
//                   <ChevronUp className="h-3.5 w-3.5" /> Tutup Tabel Input
//                 </>
//               ) : (
//                 <>
//                   <ChevronDown className="h-3.5 w-3.5" /> Buka Tabel Input
//                 </>
//               )}
//             </button>
//           </div>

//           {/* Tabel Input Section 1 */}
//           {isTableVisible("safety") && (
//             <KpiTable
//               title="Input Safety (Jan – Dec)"
//               data={data}
//               onChange={handleCellChange}
//               rows={[
//                 { type: "input", label: "Kecelakaan Kerja — Kejadian", field: "workAccident" },
//                 { type: "formula", label: "Kecelakaan Kerja — Akumulasi", values: computed.workAccidentAcc },
//                 { type: "input", label: "Commuter Accident — Kejadian", field: "commuterAccident" },
//                 { type: "formula", label: "Commuter Accident — Akumulasi", values: computed.commuterAccidentAcc },
//                 { type: "input", label: "Near Miss — Kejadian", field: "nearMiss" },
//                 { type: "formula", label: "Near Miss — Akumulasi", values: computed.nearMissAcc },
//               ]}
//             />
//           )}

//           {/* 3 Grafik Section 1 */}
//           <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
//             {/* Grafik 1.1: Kecelakaan Kerja */}
//             <ChartCard
//               title="Kecelakaan Kerja"
//               subtitle="Kejadian bulanan vs Akumulasi"
//               badgeLabel="Total YTD"
//               badgeValue={`${totalWorkAcc} Kasus`}
//               badgeTone={totalWorkAcc > 0 ? "rose" : "emerald"}
//             >
//               <ResponsiveContainer width="100%" height="100%">
//                 <AreaChart data={safetyWorkData} margin={{ top: 28, right: 10, left: 0, bottom: 0 }}>
//                   <defs>
//                     <linearGradient id="gradAccWork" x1="0" y1="0" x2="0" y2="1">
//                       <stop offset="5%" stopColor={THEME_COLORS.safetyWorkAcc} stopOpacity={0.22} />
//                       <stop offset="95%" stopColor={THEME_COLORS.safetyWorkAcc} stopOpacity={0} />
//                     </linearGradient>
//                   </defs>
//                   <CartesianGrid strokeDasharray="3 3" stroke={THEME_COLORS.gridLine} vertical={false} />
//                   <XAxis dataKey="month" interval={0} tick={compactAxisTick} axisLine={false} tickLine={false} />
//                   <YAxis width={24} allowDecimals={false} tick={axisTick} axisLine={false} tickLine={false} />
//                   <Tooltip content={<CustomTooltip suffix=" kasus" />} />
//                   <Legend wrapperStyle={legendStyle} iconType="circle" />
//                   <Area
//                     type="monotone"
//                     dataKey="Akumulasi"
//                     stroke={THEME_COLORS.safetyWorkAcc}
//                     strokeWidth={2.5}
//                     fill="url(#gradAccWork)"
//                     dot={{ r: 3, fill: "#FFFFFF", stroke: THEME_COLORS.safetyWorkAcc, strokeWidth: 2 }}
//                     activeDot={{ r: 5 }}
//                   >
//                     {showDataLabels && <LabelList dataKey="Akumulasi" content={rosePill} />}
//                   </Area>
//                   <Area
//                     type="monotone"
//                     dataKey="Kejadian"
//                     stroke={THEME_COLORS.safetyIncident}
//                     strokeWidth={2}
//                     fill="none"
//                     dot={{ r: 3, fill: THEME_COLORS.safetyIncident }}
//                     activeDot={{ r: 5 }}
//                   />
//                 </AreaChart>
//               </ResponsiveContainer>
//             </ChartCard>

//             {/* Grafik 1.2: Commuter Accident */}
//             <ChartCard
//               title="Commuter Accident"
//               subtitle="Kejadian bulanan vs Akumulasi"
//               badgeLabel="Total YTD"
//               badgeValue={`${totalCommuterAcc} Kasus`}
//               badgeTone={totalCommuterAcc > 0 ? "amber" : "emerald"}
//             >
//               <ResponsiveContainer width="100%" height="100%">
//                 <AreaChart data={safetyCommuterData} margin={{ top: 28, right: 10, left: 0, bottom: 0 }}>
//                   <defs>
//                     <linearGradient id="gradAccComm" x1="0" y1="0" x2="0" y2="1">
//                       <stop offset="5%" stopColor={THEME_COLORS.safetyCommAcc} stopOpacity={0.24} />
//                       <stop offset="95%" stopColor={THEME_COLORS.safetyCommAcc} stopOpacity={0} />
//                     </linearGradient>
//                   </defs>
//                   <CartesianGrid strokeDasharray="3 3" stroke={THEME_COLORS.gridLine} vertical={false} />
//                   <XAxis dataKey="month" interval={0} tick={compactAxisTick} axisLine={false} tickLine={false} />
//                   <YAxis width={24} allowDecimals={false} tick={axisTick} axisLine={false} tickLine={false} />
//                   <Tooltip content={<CustomTooltip suffix=" kasus" />} />
//                   <Legend wrapperStyle={legendStyle} iconType="circle" />
//                   <Area
//                     type="monotone"
//                     dataKey="Akumulasi"
//                     stroke={THEME_COLORS.safetyCommAcc}
//                     strokeWidth={2.5}
//                     fill="url(#gradAccComm)"
//                     dot={{ r: 3, fill: "#FFFFFF", stroke: THEME_COLORS.safetyCommAcc, strokeWidth: 2 }}
//                     activeDot={{ r: 5 }}
//                   >
//                     {showDataLabels && <LabelList dataKey="Akumulasi" content={amberPill} />}
//                   </Area>
//                   <Area
//                     type="monotone"
//                     dataKey="Kejadian"
//                     stroke={THEME_COLORS.safetyIncident}
//                     strokeWidth={2}
//                     fill="none"
//                     dot={{ r: 3, fill: THEME_COLORS.safetyIncident }}
//                     activeDot={{ r: 5 }}
//                   />
//                 </AreaChart>
//               </ResponsiveContainer>
//             </ChartCard>

//             {/* Grafik 1.3: Near Miss */}
//             <ChartCard
//               title="Near Miss"
//               subtitle="Kejadian bulanan vs Akumulasi"
//               badgeLabel="Total YTD"
//               badgeValue={`${totalNearMiss} Kasus`}
//               badgeTone="blue"
//             >
//               <ResponsiveContainer width="100%" height="100%">
//                 <AreaChart data={safetyNearMissData} margin={{ top: 28, right: 10, left: 0, bottom: 0 }}>
//                   <defs>
//                     <linearGradient id="gradAccNear" x1="0" y1="0" x2="0" y2="1">
//                       <stop offset="5%" stopColor={THEME_COLORS.safetyNearAcc} stopOpacity={0.24} />
//                       <stop offset="95%" stopColor={THEME_COLORS.safetyNearAcc} stopOpacity={0} />
//                     </linearGradient>
//                   </defs>
//                   <CartesianGrid strokeDasharray="3 3" stroke={THEME_COLORS.gridLine} vertical={false} />
//                   <XAxis dataKey="month" interval={0} tick={compactAxisTick} axisLine={false} tickLine={false} />
//                   <YAxis width={24} allowDecimals={false} tick={axisTick} axisLine={false} tickLine={false} />
//                   <Tooltip content={<CustomTooltip suffix=" kasus" />} />
//                   <Legend wrapperStyle={legendStyle} iconType="circle" />
//                   <Area
//                     type="monotone"
//                     dataKey="Akumulasi"
//                     stroke={THEME_COLORS.safetyNearAcc}
//                     strokeWidth={2.5}
//                     fill="url(#gradAccNear)"
//                     dot={{ r: 3, fill: "#FFFFFF", stroke: THEME_COLORS.safetyNearAcc, strokeWidth: 2 }}
//                     activeDot={{ r: 5 }}
//                   >
//                     {showDataLabels && <LabelList dataKey="Akumulasi" content={bluePill} />}
//                   </Area>
//                   <Area
//                     type="monotone"
//                     dataKey="Kejadian"
//                     stroke="#15283F"
//                     strokeWidth={2}
//                     fill="none"
//                     dot={{ r: 3, fill: "#15283F" }}
//                     activeDot={{ r: 5 }}
//                   />
//                 </AreaChart>
//               </ResponsiveContainer>
//             </ChartCard>
//           </div>
//         </section>
//       )}

//       {/* ========================================================================
// - SECTION 2: QUALITY (3 GRAFIK: Customer Claim, Defect Internal, NG Scrap)
// - ======================================================================== */}
//       {showSection("quality") && (
//         <section className="space-y-4 rounded-2xl border border-slate-200/80 bg-white p-4 sm:p-5">
//           {/* Header Section 2 */}
//           <div className="flex flex-wrap items-center justify-between gap-2">
//             <div className="flex items-center gap-2.5">
//               <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#15283F] text-white">
//                 <Award className="h-4 w-4" />
//               </div>
//               <div>
//                 <h3 className="text-sm font-bold text-[#15283F] sm:text-base">
//                   2. Quality
//                 </h3>
//                 <p className="text-xs text-[#64748B]">
//                   Customer Claim, Defect Internal (Temuan QC), dan Scrap NG Part (Kg)
//                 </p>
//               </div>
//             </div>
//             <button
//               type="button"
//               onClick={() => toggleSectionTable("quality")}
//               className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-[#15283F] hover:bg-slate-50"
//             >
//               {isTableVisible("quality") ? (
//                 <>
//                   <ChevronUp className="h-3.5 w-3.5" /> Tutup Tabel Input
//                 </>
//               ) : (
//                 <>
//                   <ChevronDown className="h-3.5 w-3.5" /> Buka Tabel Input
//                 </>
//               )}
//             </button>
//           </div>

//           {/* Tabel Input Section 2 */}
//           {isTableVisible("quality") && (
//             <div className="space-y-3">
//               <KpiTable
//                 title="Customer Claim & Defect Internal (Temuan QC)"
//                 data={data}
//                 onChange={handleCellChange}
//                 rows={[
//                   { type: "input", label: "Customer Claim — Kejadian", field: "customerClaimCount" },
//                   { type: "input", label: "Customer Claim — Qty Part", field: "customerClaimQty" },
//                   { type: "input", label: "Defect Internal — Kejadian", field: "defectInternalCount" },
//                   { type: "input", label: "Defect Internal — Qty Part", field: "defectInternalQty" },
//                 ]}
//               />
//               <KpiTable
//                 title="NG Part (Scrap) — Baris Biru Otomatis Terhubung dari Section 3 Delivery"
//                 data={data}
//                 onChange={handleCellChange}
//                 rows={[
//                   { type: "formula", label: "Produksi (Pcs)", values: computed.produksiPcs, hint: "= Finish Comp ASSY + Sub ASSY" },
//                   { type: "formula", label: "OK Part (Pcs)", values: computed.okPartPcs, hint: "= Produksi - NG Part" },
//                   { type: "input", label: "NG Part (Pcs)", field: "ngPartPcs" },
//                   { type: "input", label: "Total NG Part (Kg)", field: "totalNgPartKg" },
//                   { type: "formula", label: "Produksi Longpipe (mm)", values: computed.produksiLongpipeMm, hint: "= Length LongPipe (Delivery)" },
//                   { type: "formula", label: "OK Longpipe (mm)", values: computed.okLongpipeMm, hint: "= Produksi Longpipe - NG Longpipe" },
//                   { type: "input", label: "NG Longpipe (mm)", field: "ngLongpipeMm" },
//                   { type: "input", label: "Total NG Longpipe (Kg)", field: "totalNgLongpipeKg" },
//                   { type: "formula", label: "Total Berat NG All (Kg)", values: computed.totalBeratNgAllKg, decimals: 2, hint: "= Total NG Part (Kg) + Total NG Longpipe (Kg)" },
//                 ]}
//               />
//             </div>
//           )}

//           {/* 3 Grafik Section 2 */}
//           <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
//             {/* Grafik 2.1: Customer Claim */}
//             <ChartCard
//               title="Customer Claim"
//               subtitle="Bar: Kejadian · Kotak: Qty Part"
//               badgeLabel="Total Qty"
//               badgeValue={`${formatNumber(totalClaimQty)} Pcs`}
//               badgeTone="amber"
//             >
//               <ResponsiveContainer width="100%" height="100%">
//                 <ComposedChart data={qualityClaimData} margin={{ top: 28, right: 4, left: 0, bottom: 0 }}>
//                   <CartesianGrid strokeDasharray="3 3" stroke={THEME_COLORS.gridLine} vertical={false} />
//                   <XAxis dataKey="month" interval={0} tick={compactAxisTick} axisLine={false} tickLine={false} />
//                   <YAxis yAxisId="left" width={24} allowDecimals={false} tick={axisTick} axisLine={false} tickLine={false} />
//                   <YAxis yAxisId="right" width={26} orientation="right" tick={axisTick} axisLine={false} tickLine={false} />
//                   <Tooltip content={<CustomTooltip />} />
//                   <Legend wrapperStyle={legendStyle} iconType="circle" />
//                   <Bar yAxisId="left" dataKey="Kejadian" fill={THEME_COLORS.claimBar} radius={[5, 5, 0, 0]} maxBarSize={22} />
//                   <Line
//                     yAxisId="right"
//                     type="monotone"
//                     dataKey="Qty Part"
//                     stroke={THEME_COLORS.claimLine}
//                     strokeWidth={2.5}
//                     dot={{ r: 3, fill: "#FFFFFF", stroke: THEME_COLORS.claimLine, strokeWidth: 2 }}
//                     activeDot={{ r: 5 }}
//                   >
//                     {showDataLabels && <LabelList dataKey="Qty Part" content={rosePill} />}
//                   </Line>
//                 </ComposedChart>
//               </ResponsiveContainer>
//             </ChartCard>

//             {/* Grafik 2.2: Defect Internal (Temuan QC) */}
//             <ChartCard
//               title="Defect Internal (Temuan QC)"
//               subtitle="Bar: Kejadian · Kotak: Qty Part"
//               badgeLabel="Total Qty"
//               badgeValue={`${formatNumber(totalDefectQty)} Pcs`}
//               badgeTone="slate"
//             >
//               <ResponsiveContainer width="100%" height="100%">
//                 <ComposedChart data={qualityDefectData} margin={{ top: 28, right: 4, left: 0, bottom: 0 }}>
//                   <CartesianGrid strokeDasharray="3 3" stroke={THEME_COLORS.gridLine} vertical={false} />
//                   <XAxis dataKey="month" interval={0} tick={compactAxisTick} axisLine={false} tickLine={false} />
//                   <YAxis yAxisId="left" width={24} allowDecimals={false} tick={axisTick} axisLine={false} tickLine={false} />
//                   <YAxis yAxisId="right" width={26} orientation="right" tick={axisTick} axisLine={false} tickLine={false} />
//                   <Tooltip content={<CustomTooltip />} />
//                   <Legend wrapperStyle={legendStyle} iconType="circle" />
//                   <Bar yAxisId="left" dataKey="Kejadian" fill={THEME_COLORS.defectBar} radius={[5, 5, 0, 0]} maxBarSize={22} />
//                   <Line
//                     yAxisId="right"
//                     type="monotone"
//                     dataKey="Qty Part"
//                     stroke={THEME_COLORS.defectLine}
//                     strokeWidth={2.5}
//                     dot={{ r: 3, fill: "#FFFFFF", stroke: THEME_COLORS.defectLine, strokeWidth: 2 }}
//                     activeDot={{ r: 5 }}
//                   >
//                     {showDataLabels && <LabelList dataKey="Qty Part" content={amberPill} />}
//                   </Line>
//                 </ComposedChart>
//               </ResponsiveContainer>
//             </ChartCard>

//             {/* Grafik 2.3: NG Part Scrap (Kg) */}
//             <ChartCard
//               title="NG Part Scrap (Kg)"
//               subtitle="Bar: NG Part & Longpipe · Kotak: Total NG (Kg)"
//               badgeLabel="Total NG"
//               badgeValue={`${formatNumber(totalNgKg, 1)} Kg`}
//               badgeTone="rose"
//             >
//               <ResponsiveContainer width="100%" height="100%">
//                 <ComposedChart data={qualityNgData} margin={{ top: 28, right: 8, left: 0, bottom: 0 }}>
//                   <CartesianGrid strokeDasharray="3 3" stroke={THEME_COLORS.gridLine} vertical={false} />
//                   <XAxis dataKey="month" interval={0} tick={compactAxisTick} axisLine={false} tickLine={false} />
//                   <YAxis width={34} tick={axisTick} axisLine={false} tickLine={false} />
//                   <Tooltip content={<CustomTooltip suffix=" Kg" decimals={1} />} />
//                   <Legend wrapperStyle={legendStyle} iconType="circle" />
//                   <Bar dataKey="NG Part (Kg)" fill={THEME_COLORS.ngPartBar} radius={[4, 4, 0, 0]} maxBarSize={14} />
//                   <Bar dataKey="NG Longpipe (Kg)" fill={THEME_COLORS.ngLongpipeBar} radius={[4, 4, 0, 0]} maxBarSize={14} />
//                   <Line
//                     type="monotone"
//                     dataKey="Total NG (Kg)"
//                     stroke={THEME_COLORS.ngTotalLine}
//                     strokeWidth={2.5}
//                     dot={{ r: 3, fill: "#FFFFFF", stroke: THEME_COLORS.ngTotalLine, strokeWidth: 2 }}
//                     activeDot={{ r: 5 }}
//                   >
//                     {showDataLabels && <LabelList dataKey="Total NG (Kg)" content={navyPill} />}
//                   </Line>
//                 </ComposedChart>
//               </ResponsiveContainer>
//             </ChartCard>
//           </div>
//         </section>
//       )}

//       {/* ========================================================================
// - SECTION 3: DELIVERY (2 GRAFIK: Length Production & Production Chart ASSY)
// - ======================================================================== */}
//       {showSection("delivery") && (
//         <section className="space-y-4 rounded-2xl border border-slate-200/80 bg-white p-4 sm:p-5">
//           {/* Header Section 3 */}
//           <div className="flex flex-wrap items-center justify-between gap-2">
//             <div className="flex items-center gap-2.5">
//               <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#15283F] text-white">
//                 <Truck className="h-4 w-4" />
//               </div>
//               <div>
//                 <h3 className="text-sm font-bold text-[#15283F] sm:text-base">
//                   3. Delivery (Pencapaian Produksi)
//                 </h3>
//                 <p className="text-xs text-[#64748B]">
//                   Output panjang produksi (mm) dan kuantitas unit ASSY (pcs)
//                 </p>
//               </div>
//             </div>
//             <button
//               type="button"
//               onClick={() => toggleSectionTable("delivery")}
//               className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-[#15283F] hover:bg-slate-50"
//             >
//               {isTableVisible("delivery") ? (
//                 <>
//                   <ChevronUp className="h-3.5 w-3.5" /> Tutup Tabel Input
//                 </>
//               ) : (
//                 <>
//                   <ChevronDown className="h-3.5 w-3.5" /> Buka Tabel Input
//                 </>
//               )}
//             </button>
//           </div>

//           {/* Tabel Input Section 3 */}
//           {isTableVisible("delivery") && (
//             <KpiTable
//               title="Input Pencapaian Produksi"
//               data={data}
//               onChange={handleCellChange}
//               rows={[
//                 { type: "input", label: "Length LongPipe (mm)", field: "lengthLongpipeMm" },
//                 { type: "formula", label: "Length Proses Weld (mm)", values: computed.lengthProsesWeldMm, hint: "= Total Length - Length LongPipe" },
//                 { type: "input", label: "Finish Comp ASSY (pcs)", field: "finishCompAssyPcs" },
//                 { type: "input", label: "Sub ASSY (pcs)", field: "subAssyPcs" },
//                 { type: "input", label: "Total Length (mm)", field: "totalLengthMm" },
//               ]}
//             />
//           )}

//           {/* 2 Grafik Section 3 */}
//           <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
//             {/* Grafik 3.1: Length Production */}
//             <ChartCard
//               title={`Length Production (${year})`}
//               subtitle="Stacked Bar: Weld & LongPipe · Kotak: Total Length (mm)"
//               badgeLabel="Total YTD"
//               badgeValue={`${compactAxis(totalLengthMm)} mm`}
//               badgeTone="blue"
//             >
//               <ResponsiveContainer width="100%" height="100%">
//                 <ComposedChart data={deliveryLengthData} margin={{ top: 28, right: 16, left: -8, bottom: 0 }}>
//                   <CartesianGrid strokeDasharray="3 3" stroke={THEME_COLORS.gridLine} vertical={false} />
//                   <XAxis dataKey="month" interval={0} tick={axisTick} axisLine={false} tickLine={false} />
//                   <YAxis tickFormatter={compactAxis} tick={axisTick} axisLine={false} tickLine={false} />
//                   <Tooltip content={<CustomTooltip suffix=" mm" />} />
//                   <Legend wrapperStyle={legendStyle} iconType="circle" />
//                   <Bar
//                     stackId="len"
//                     dataKey="Length Weld"
//                     fill={THEME_COLORS.lengthWeldBar}
//                     maxBarSize={26}
//                   />
//                   <Bar
//                     stackId="len"
//                     dataKey="Length LongPipe"
//                     fill={THEME_COLORS.lengthLongpipeBar}
//                     radius={[5, 5, 0, 0]}
//                     maxBarSize={26}
//                   />
//                   <Line
//                     type="monotone"
//                     dataKey="Total Length"
//                     stroke={THEME_COLORS.lengthTotalLine}
//                     strokeWidth={2.5}
//                     dot={{ r: 3.5, fill: "#FFFFFF", stroke: "#0F172A", strokeWidth: 2 }}
//                     activeDot={{ r: 5 }}
//                   >
//                     {showDataLabels && <LabelList dataKey="Total Length" content={navyPill} />}
//                   </Line>
//                 </ComposedChart>
//               </ResponsiveContainer>
//             </ChartCard>

//             {/* Grafik 3.2: Production Chart (Pcs) */}
//             <ChartCard
//               title={`Production Chart ${plantName} (${year})`}
//               subtitle="Perbandingan Finish Comp ASSY vs Sub ASSY (Pcs)"
//               badgeLabel="Total Output"
//               badgeValue={`${compactAxis(totalPcsAll)} Pcs`}
//               badgeTone="emerald"
//             >
//               <ResponsiveContainer width="100%" height="100%">
//                 <BarChart data={deliveryPcsData} margin={{ top: 38, right: 12, left: -8, bottom: 0 }} barGap={4}>
//                   <CartesianGrid strokeDasharray="3 3" stroke={THEME_COLORS.gridLine} vertical={false} />
//                   <XAxis dataKey="month" interval={0} tick={axisTick} axisLine={false} tickLine={false} />
//                   <YAxis tickFormatter={compactAxis} tick={axisTick} axisLine={false} tickLine={false} />
//                   <Tooltip content={<CustomTooltip suffix=" pcs" />} />
//                   <Legend wrapperStyle={legendStyle} iconType="circle" />
//                   <Bar dataKey="Finish Comp ASSY" fill={THEME_COLORS.finishAssyBar} radius={[5, 5, 0, 0]} maxBarSize={18}>
//                     {showDataLabels && <LabelList dataKey="Finish Comp ASSY" content={emeraldMicroPill} />}
//                   </Bar>
//                   <Bar dataKey="Sub ASSY" fill={THEME_COLORS.subAssyBar} radius={[5, 5, 0, 0]} maxBarSize={18}>
//                     {showDataLabels && <LabelList dataKey="Sub ASSY" content={yellowMicroPill} />}
//                   </Bar>
//                 </BarChart>
//               </ResponsiveContainer>
//             </ChartCard>
//           </div>
//         </section>
//       )}

//       {/* ========================================================================
// - SECTION 4: COST (1 GRAFIK: Cost Reduction & Kaizen)
// - ======================================================================== */}
//       {showSection("cost") && (
//         <section className="space-y-4 rounded-2xl border border-slate-200/80 bg-white p-4 sm:p-5">
//           {/* Header Section 4 */}
//           <div className="flex flex-wrap items-center justify-between gap-2">
//             <div className="flex items-center gap-2.5">
//               <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#15283F] text-white">
//                 <Coins className="h-4 w-4" />
//               </div>
//               <div>
//                 <h3 className="text-sm font-bold text-[#15283F] sm:text-base">
//                   4. Cost (Cost Reduction)
//                 </h3>
//                 <p className="text-xs text-[#64748B]">
//                   Jumlah aktivitas Kaizen & realisasi penghematan biaya (Rp)
//                 </p>
//               </div>
//             </div>
//             <button
//               type="button"
//               onClick={() => toggleSectionTable("cost")}
//               className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-[#15283F] hover:bg-slate-50"
//             >
//               {isTableVisible("cost") ? (
//                 <>
//                   <ChevronUp className="h-3.5 w-3.5" /> Tutup Tabel Input
//                 </>
//               ) : (
//                 <>
//                   <ChevronDown className="h-3.5 w-3.5" /> Buka Tabel Input
//                 </>
//               )}
//             </button>
//           </div>

//           {/* Tabel Input Section 4 */}
//           {isTableVisible("cost") && (
//             <KpiTable
//               title="Input Cost Reduction & Kaizen"
//               data={data}
//               onChange={handleCellChange}
//               rows={[
//                 { type: "input", label: "Qty Kaizen", field: "qtyKaizen" },
//                 { type: "input", label: "Amount (Rp)", field: "costAmount" },
//                 { type: "formula", label: "Accumulation (Rp)", values: computed.costAccumulation },
//               ]}
//             />
//           )}

//           {/* Grafik 4.1: Cost Reduction */}
//           <ChartCard
//             title={`Cost Reduction ${year}`}
//             subtitle="Bar: Qty Kaizen · Kotak: Penghematan Bulanan (Rp)"
//             badgeLabel="Total Saving YTD"
//             badgeValue={`Rp ${compactAxis(totalCostSaving)}`}
//             badgeTone="emerald"
//           >
//             <ResponsiveContainer width="100%" height="100%">
//               <ComposedChart data={costData} margin={{ top: 28, right: 16, left: -16, bottom: 0 }}>
//                 <CartesianGrid strokeDasharray="3 3" stroke={THEME_COLORS.gridLine} vertical={false} />
//                 <XAxis dataKey="month" interval={0} tick={axisTick} axisLine={false} tickLine={false} />
//                 <YAxis yAxisId="left" allowDecimals={false} tick={axisTick} axisLine={false} tickLine={false} />
//                 <YAxis yAxisId="right" orientation="right" tickFormatter={compactAxis} tick={axisTick} axisLine={false} tickLine={false} />
//                 <Tooltip content={<CustomTooltip />} />
//                 <Legend wrapperStyle={legendStyle} iconType="circle" />
//                 <Bar yAxisId="left" dataKey="Qty Kaizen" fill={THEME_COLORS.kaizenBar} radius={[6, 6, 0, 0]} maxBarSize={28} />
//                 <Line
//                   yAxisId="right"
//                   type="monotone"
//                   dataKey="Amount"
//                   stroke={THEME_COLORS.costAmountLine}
//                   strokeWidth={2.5}
//                   dot={{ r: 3.5, fill: "#FFFFFF", stroke: THEME_COLORS.costAmountLine, strokeWidth: 2 }}
//                   activeDot={{ r: 5 }}
//                 >
//                   {showDataLabels && <LabelList dataKey="Amount" content={emeraldPill} />}
//                 </Line>
//               </ComposedChart>
//             </ResponsiveContainer>
//           </ChartCard>
//         </section>
//       )}

//       {/* ========================================================================
// - SECTION 5: MAN POWER (1 GRAFIK: Ratio Kehadiran MP)
// - ======================================================================== */}
//       {showSection("manpower") && (
//         <section className="space-y-4 rounded-2xl border border-slate-200/80 bg-white p-4 sm:p-5">
//           {/* Header Section 5 */}
//           <div className="flex flex-wrap items-center justify-between gap-2">
//             <div className="flex items-center gap-2.5">
//               <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#15283F] text-white">
//                 <Users className="h-4 w-4" />
//               </div>
//               <div>
//                 <h3 className="text-sm font-bold text-[#15283F] sm:text-base">
//                   5. Man Power (Ratio Kehadiran MP)
//                 </h3>
//                 <p className="text-xs text-[#64748B]">
//                   Skala fokus otomatis di rentang aktual agar selisih pencapaian terlihat jelas
//                 </p>
//               </div>
//             </div>
//             <button
//               type="button"
//               onClick={() => toggleSectionTable("manpower")}
//               className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-[#15283F] hover:bg-slate-50"
//             >
//               {isTableVisible("manpower") ? (
//                 <>
//                   <ChevronUp className="h-3.5 w-3.5" /> Tutup Tabel Input
//                 </>
//               ) : (
//                 <>
//                   <ChevronDown className="h-3.5 w-3.5" /> Buka Tabel Input
//                 </>
//               )}
//             </button>
//           </div>

//           {/* Tabel Input Section 5 */}
//           {isTableVisible("manpower") && (
//             <KpiTable
//               title="Input Ratio Kehadiran MP (%)"
//               data={data}
//               onChange={handleCellChange}
//               rows={[
//                 { type: "input", label: "Attendance Ratio (%)", field: "attendanceRatioPct", step: "0.01" },
//                 { type: "input", label: "Achievement Ratio (%)", field: "achievementRatioPct", step: "0.01" },
//               ]}
//             />
//           )}

//           {/* Grafik 5.1: Ratio Kehadiran MP */}
//           <ChartCard
//             title="Ratio Kehadiran MP (%)"
//             subtitle="Perbandingan Target Attendance vs Achievement aktual"
//             badgeLabel="Rata-rata"
//             badgeValue={`${formatNumber(avgAchievement, 2)}%`}
//             badgeTone={avgAchievement >= 99 ? "emerald" : "amber"}
//           >
//             <ResponsiveContainer width="100%" height="100%">
//               <BarChart data={mpData} margin={{ top: 28, right: 16, left: -12, bottom: 0 }} barGap={4}>
//                 <CartesianGrid strokeDasharray="3 3" stroke={THEME_COLORS.gridLine} vertical={false} />
//                 <XAxis dataKey="month" interval={0} tick={axisTick} axisLine={false} tickLine={false} />
//                 <YAxis
//                   domain={[mpDomainMin, 100.5]}
//                   tick={axisTick}
//                   axisLine={false}
//                   tickLine={false}
//                   unit="%"
//                 />
//                 <Tooltip content={<CustomTooltip suffix="%" decimals={2} />} />
//                 <Legend wrapperStyle={legendStyle} iconType="circle" />
//                 <ReferenceLine
//                   y={99}
//                   stroke="#64748B"
//                   strokeDasharray="4 4"
//                   label={{ value: "Target 99%", position: "insideTopRight", fontSize: 10, fill: "#475569" }}
//                 />
//                 <Bar dataKey="Target Attendance" fill={THEME_COLORS.mpTargetBar} radius={[5, 5, 0, 0]} maxBarSize={18} />
//                 <Bar dataKey="Achievement" fill={THEME_COLORS.mpAchieveBar} radius={[5, 5, 0, 0]} maxBarSize={18}>
//                   {showDataLabels && <LabelList dataKey="Achievement" content={pctPill} />}
//                 </Bar>
//               </BarChart>
//             </ResponsiveContainer>
//           </ChartCard>
//         </section>
//       )}

//       {/* ==================== TOMBOL CEPAT DI BAGIAN BAWAH ==================== */}
//       {!chartsOnlyMode && (
//         <div className="flex justify-end">
//           <button
//             type="button"
//             onClick={toggleAllChartsOnly}
//             className="inline-flex items-center gap-2 rounded-xl bg-[#2563EB] px-5 py-2.5 text-xs font-semibold text-white shadow-md transition-colors hover:bg-[#1D4ED8]"
//           >
//             <Calculator className="h-4 w-4" />
//             Selesai Input — Tampilkan Grafik Saja
//           </button>
//         </div>
//       )}
//     </div>
//   );
// }

"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Factory,
  Eye,
  EyeOff,
  RotateCcw,
  FileSpreadsheet,
  ChevronDown,
  ChevronUp,
  Calculator,
  ShieldAlert,
  Award,
  Truck,
  Coins,
  Users,
  Hash,
} from "lucide-react";
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  BarChart,
  Bar,
  ComposedChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  LabelList,
  ReferenceLine,
} from "recharts";
import {
  MONTHS,
  KpiInputData,
  MonthlyValues,
  SAMPLE_KPI_2026,
  computeKpi,
  createEmptyKpiData,
  formatNumber,
} from "@/lib/kpi-data";

/* ============================================================================
 * [1] PUSAT PENGATURAN WARNA (EDIT WARNA DI SINI AGAR LEBIH MUDAH)
 * ============================================================================ */
const THEME_COLORS = {
  // Background kartu di belakang chart (Biru Muda)
  chartCardBg: "#EFF6FF",       // Bisa diganti misal: #E0F2FE (sky) atau #DBEAFE (biru sedikit lebih pekat)
  chartCardBorder: "#BFDBFE",   // Warna garis pinggir kartu chart
  gridLine: "#CBD5E1",          // Warna garis putus-putus horizontal di dalam chart
  axisText: "#475569",          // Warna teks sumbu X (Jan-Dec) dan sumbu Y

  // Warna Chart Section 1: Safety
  safetyWorkAcc: "#E11D48",     // Garis Akumulasi Kecelakaan Kerja
  safetyCommAcc: "#D97706",     // Garis Akumulasi Commuter Accident
  safetyNearAcc: "#0284C7",     // Garis Akumulasi Near Miss
  safetyIncident: "#2563EB",    // Garis Kejadian Bulanan

  // Warna Chart Section 2: Quality
  claimBar: "#F59E0B",          // Batang Kejadian Customer Claim
  claimLine: "#E11D48",         // Garis Qty Part Customer Claim
  defectBar: "#3B82F6",         // Batang Kejadian Defect Internal
  defectLine: "#D97706",        // Garis Qty Part Defect Internal
  ngPartBar: "#F43F5E",         // Batang NG Part (Kg)
  ngLongpipeBar: "#F59E0B",     // Batang NG Longpipe (Kg)
  ngTotalLine: "#15283F",       // Garis Total Berat NG (Kg)

  // Warna Chart Section 3: Delivery (disesuaikan dengan style kamu)
  lengthWeldBar: "#F5C2E7",     // Batang bawah: Length Proses Weld
  lengthLongpipeBar: "#D9F99D", // Batang atas: Length LongPipe
  lengthTotalLine: "#B45309",   // Garis: Total Length
  finishAssyBar: "#059669",     // Batang kiri: Finish Comp ASSY
  subAssyBar: "#EAB308",        // Batang kanan: Sub ASSY

  // Warna Chart Section 4: Cost
  kaizenBar: "#2563EB",         // Batang Qty Kaizen
  costAmountLine: "#10B981",    // Garis Amount (Rp)

  // Warna Chart Section 5: Man Power
  mpTargetBar: "#94A3B8",       // Batang Target Attendance
  mpAchieveBar: "#2563EB",      // Batang Achievement Aktual
};

type SectionKey = "safety" | "quality" | "delivery" | "cost" | "manpower";

interface KpiWorkspaceProps {
  plantSlug: string;
  plantName: string;
}

/* ============================================================================
 * [2] FUNGSI BANTU FORMAT ANGKA (M = Juta, k = Ribu, Persen, Total, Rata-rata)
 * ============================================================================ */
function compactAxis(val: number): string {
  const abs = Math.abs(val);
  if (abs >= 1_000_000_000) return `${(val / 1_000_000_000).toFixed(1)}B`;
  if (abs >= 1_000_000) return `${(val / 1_000_000).toFixed(1)}M`;
  if (abs >= 1_000) return `${(val / 1_000).toFixed(0)}k`;
  return String(val);
}

function formatCompactPill(num: number): string {
  const abs = Math.abs(num);
  if (abs >= 1_000_000_000) return `${(num / 1_000_000_000).toFixed(1)}B`;
  if (abs >= 1_000_000) return `${(num / 1_000_000).toFixed(1)}M`;
  if (abs >= 1_000) return `${(num / 1_000).toFixed(0)}k`;
  return Number.isInteger(num) ? String(num) : num.toFixed(1);
}

function formatPctPill(num: number): string {
  return `${num.toFixed(1)}%`;
}

function sumArray(arr: number[]): number {
  return arr.reduce((acc, v) => acc + (Number.isFinite(v) ? v : 0), 0);
}

function avgNonZero(arr: number[]): number {
  const valid = arr.filter((v) => Number.isFinite(v) && v > 0);
  if (valid.length === 0) return 0;
  return valid.reduce((a, b) => a + b, 0) / valid.length;
}

/* ============================================================================
 * [3] KOMPONEN KOTAK ANGKA MINI DI ATAS PUCUK GRAFIK (PILL LABEL)
 * ============================================================================ */
interface PillLabelOptions {
  fill?: string;
  stroke?: string;
  textColor?: string;
  formatter?: (val: number) => string;
  fontSize?: number;
  offsetY?: number;
}

function createPillLabel({
  fill = "#FFFFFF",
  stroke = "#CBD5E1",
  textColor = "#0F172A",
  formatter = formatCompactPill,
  fontSize = 9,
  offsetY = 0,
}: PillLabelOptions = {}) {
  return function PillLabel(props: {
    x?: unknown;
    y?: unknown;
    width?: unknown;
    value?: unknown;
  }) {
    const { x, y, width, value } = props;
    if (value === null || value === undefined || value === "") return null;
    const num = Number(value);
    if (!Number.isFinite(num) || num === 0) return null;

    const text = formatter(num);
    if (!text) return null;

    const nx = Number(x ?? 0);
    const ny = Number(y ?? 0);
    const nw = Number(width ?? 0);
    const cx = nw > 0 ? nx + nw / 2 : nx;

    const boxH = fontSize + 7;
    const boxW = Math.max(20, text.length * (fontSize * 0.62) + 8);
    const rx = cx - boxW / 2;
    const ry = ny - boxH - 6 + offsetY;

    return (
      <g pointerEvents="none">
        <rect
          x={rx}
          y={ry}
          width={boxW}
          height={boxH}
          rx={4}
          ry={4}
          fill={fill}
          stroke={stroke}
          strokeWidth={1}
        />
        <text
          x={cx}
          y={ry + boxH / 2 + 0.5}
          textAnchor="middle"
          dominantBaseline="central"
          fill={textColor}
          fontSize={fontSize}
          fontWeight={700}
          fontFamily="ui-monospace, SFMono-Regular, Menlo, monospace"
        >
          {text}
        </text>
      </g>
    );
  };
}

/* ============================================================================
 * [4] KOMPONEN TOOLTIP (MUNCUL SAAT KURSOR DIARAHKAN / DISENTUH DI HP)
 * ============================================================================ */
interface TooltipEntry {
  name?: string;
  value?: number | string | null;
  color?: string;
}

interface CustomTooltipProps {
  active?: boolean;
  payload?: TooltipEntry[];
  label?: string;
  prefix?: string;
  suffix?: string;
  decimals?: number;
}

function CustomTooltip({
  active,
  payload,
  label,
  prefix = "",
  suffix = "",
  decimals = 0,
}: CustomTooltipProps) {
  if (!active || !payload || payload.length === 0) return null;

  return (
    <div className="min-w-[140px] rounded-xl border border-slate-700/60 bg-[#0F172A]/95 px-3 py-2 text-[11px] text-white shadow-lg backdrop-blur-xs sm:min-w-[150px] sm:px-3.5 sm:py-2.5 sm:text-xs">
      <p className="mb-1.5 border-b border-white/10 pb-1 font-semibold text-slate-300">
        Bulan {label}
      </p>
      <div className="space-y-1">
        {payload.map((entry, idx) => {
          if (entry.value === null || entry.value === undefined) return null;
          const num = Number(entry.value);
          return (
            <div key={idx} className="flex items-center justify-between gap-3">
              <span className="flex items-center gap-1.5 text-slate-300">
                <span
                  className="h-2 w-2 shrink-0 rounded-full"
                  style={{ backgroundColor: entry.color ?? "#38BDF8" }}
                />
                {entry.name}
              </span>
              <span className="font-mono font-semibold text-white">
                {prefix}
                {formatNumber(num, decimals)}
                {suffix}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

/* ============================================================================
 * [5] KOMPONEN TABEL INPUT ALA EXCEL (MOBILE-FRIENDLY SCROLL + KEYPAD ANGKA)
 * ============================================================================ */
interface EditableRowDef {
  type: "input";
  label: string;
  field: keyof KpiInputData;
  step?: string;
}

interface FormulaRowDef {
  type: "formula";
  label: string;
  values: number[];
  decimals?: number;
  hint?: string;
}

type TableRowDef = EditableRowDef | FormulaRowDef;

function KpiTable({
  title,
  rows,
  data,
  onChange,
}: {
  title: string;
  rows: TableRowDef[];
  data: KpiInputData;
  onChange: (field: keyof KpiInputData, monthIdx: number, value: number) => void;
}) {
  return (
    <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xs">
      <div className="flex flex-wrap items-center justify-between gap-1.5 border-b border-slate-200 bg-slate-50/80 px-3 py-2 sm:px-3.5">
        <span className="text-[11px] font-semibold text-[#15283F] sm:text-xs">
          {title}
        </span>
        <span className="text-[10px] text-[#64748B] sm:text-[11px]">
          <span className="sm:hidden">Geser tabel ke samping →</span>
          <span className="hidden sm:inline">
            Putih = Input Manual · Biru (fx) = Rumus Otomatis
          </span>
        </span>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full min-w-[760px] border-collapse text-xs">
          <thead>
            <tr className="bg-[#15283F] text-white">
              <th className="sticky left-0 z-10 w-28 min-w-[112px] bg-[#15283F] px-2.5 py-2 text-left text-[11px] font-semibold sm:w-52 sm:px-3 sm:text-xs">
                Parameter
              </th>
              {MONTHS.map((m) => (
                <th key={m} className="px-2 py-2 text-right font-semibold">
                  {m}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200">
            {rows.map((row) => {
              if (row.type === "formula") {
                return (
                  <tr key={row.label} className="bg-blue-50/60">
                    <td className="sticky left-0 z-10 w-28 min-w-[112px] border-r border-slate-200/70 bg-blue-50/95 px-2.5 py-2 text-[11px] leading-tight font-medium text-[#15283F] sm:w-52 sm:border-r-0 sm:px-3 sm:text-xs">
                      <div className="flex items-start gap-1.5 sm:items-center">
                        <span className="mt-0.5 shrink-0 rounded bg-[#2563EB]/15 px-1 py-0.5 font-mono text-[9px] font-bold text-[#2563EB] sm:mt-0 sm:px-1.5 sm:text-[10px]">
                          fx
                        </span>
                        <span title={row.hint ?? row.label}>{row.label}</span>
                      </div>
                    </td>
                    {row.values.map((val, idx) => (
                      <td
                        key={idx}
                        className="px-2 py-2 text-right font-mono text-[11px] font-semibold text-[#15283F] sm:text-xs"
                      >
                        {formatNumber(val, row.decimals ?? 0)}
                      </td>
                    ))}
                  </tr>
                );
              }

              const currentValues = data[row.field];
              return (
                <tr key={row.label} className="bg-white hover:bg-slate-50/70">
                  <td className="sticky left-0 z-10 w-28 min-w-[112px] border-r border-slate-200/70 bg-white px-2.5 py-1.5 text-[11px] leading-tight font-medium text-[#0F172A] sm:w-52 sm:border-r-0 sm:px-3 sm:text-xs">
                    <span title={row.label}>{row.label}</span>
                  </td>
                  {currentValues.map((val, idx) => (
                    <td key={idx} className="p-1">
                      <input
                        type="number"
                        inputMode="decimal"
                        step={row.step ?? "any"}
                        value={Number.isFinite(val) ? val : 0}
                        onChange={(e) => {
                          const parsed = parseFloat(e.target.value);
                          onChange(
                            row.field,
                            idx,
                            Number.isFinite(parsed) ? parsed : 0
                          );
                        }}
                        className="w-full min-w-[54px] rounded-md border border-slate-200 bg-white px-1.5 py-1.5 text-right font-mono text-xs text-[#0F172A] focus:border-[#2563EB] focus:ring-1 focus:ring-[#2563EB] focus:outline-none sm:min-w-[58px] sm:py-1"
                      />
                    </td>
                  ))}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}

/* ============================================================================
 * [6] KARTU PEMBUNGKUS GRAFIK (SWIPEABLE DI MOBILE + BACKGROUND BIRU MUDA)
 * ============================================================================ */
function ChartCard({
  title,
  subtitle,
  badgeLabel,
  badgeValue,
  badgeTone = "blue",
  children,
}: {
  title: string;
  subtitle?: string;
  badgeLabel?: string;
  badgeValue?: string;
  badgeTone?: "blue" | "rose" | "amber" | "emerald" | "slate";
  children: React.ReactNode;
}) {
  // Warna kotak ringkasan angka (Total YTD / Rata-rata) di pojok kanan atas kartu
  const toneClass: Record<string, string> = {
    blue: "bg-white text-[#2563EB] border-blue-200",
    rose: "bg-white text-rose-600 border-rose-200",
    amber: "bg-white text-amber-700 border-amber-200",
    emerald: "bg-white text-emerald-700 border-emerald-200",
    slate: "bg-white text-slate-700 border-slate-200",
  };

  return (
    <div
      className="flex flex-col rounded-2xl border p-3 shadow-xs transition-shadow hover:shadow-md sm:p-5"
      style={{
        backgroundColor: THEME_COLORS.chartCardBg,
        borderColor: THEME_COLORS.chartCardBorder,
      }}
    >
      {/* Header Kartu: Judul + Badge Total */}
      <div className="mb-2.5 flex items-start justify-between gap-2 sm:mb-3 sm:gap-3">
        <div className="min-w-0">
          <h4 className="text-xs font-bold text-[#0F172A] sm:truncate sm:text-sm">
            {title}
          </h4>
          {subtitle && (
            <p className="mt-0.5 text-[10px] leading-snug text-[#475569] sm:text-[11px]">
              {subtitle}
            </p>
          )}
        </div>
        {badgeValue && (
          <div
            className={`shrink-0 rounded-lg border px-2 py-1 text-right shadow-2xs sm:px-2.5 ${toneClass[badgeTone]}`}
          >
            {badgeLabel && (
              <p className="text-[8px] font-semibold tracking-wider uppercase opacity-80 sm:text-[9px]">
                {badgeLabel}
              </p>
            )}
            <p className="font-mono text-[11px] font-bold leading-tight sm:text-xs">
              {badgeValue}
            </p>
          </div>
        )}
      </div>

      {/* Petunjuk geser khusus layar HP */}
      <p className="mb-1 text-right text-[10px] font-medium text-[#2563EB]/80 sm:hidden">
        Geser grafik ke samping →
      </p>

      {/* Area Grafik: di HP min-w-[540px] agar 12 bulan & kotak angka tidak saling bertumpuk */}
      <div className="overflow-x-auto pb-1 [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden">
        <div className="h-60 min-w-[540px] sm:h-72 sm:min-w-0 sm:w-full">
          {children}
        </div>
      </div>
    </div>
  );
}

/* ============================================================================
 * [7] KOMPONEN UTAMA HALAMAN KPI WORKSPACE
 * ============================================================================ */
export function KpiWorkspace({ plantSlug, plantName }: KpiWorkspaceProps) {
  const [year, setYear] = useState("2026");
  const [data, setData] = useState<KpiInputData>(SAMPLE_KPI_2026);
  const [hydrated, setHydrated] = useState(false);
  const [activeFilter, setActiveFilter] = useState<"all" | SectionKey>("all");
  const [chartsOnlyMode, setChartsOnlyMode] = useState(false);
  const [showDataLabels, setShowDataLabels] = useState(true);
  const [openTables, setOpenTables] = useState<Record<SectionKey, boolean>>({
    safety: true,
    quality: true,
    delivery: true,
    cost: true,
    manpower: true,
  });

  // Kunci penyimpanan otomatis di browser (localStorage) per Plant & Tahun
  const storageKey = `mds_kpi_${plantSlug}_${year}`;

  useEffect(() => {
    setHydrated(false);
    try {
      const saved = localStorage.getItem(storageKey);
      if (saved) {
        setData(JSON.parse(saved) as KpiInputData);
      } else {
        setData(year === "2026" ? SAMPLE_KPI_2026 : createEmptyKpiData());
      }
    } catch {
      setData(createEmptyKpiData());
    } finally {
      setHydrated(true);
    }
  }, [storageKey, year]);

  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem(storageKey, JSON.stringify(data));
    } catch {
      // Abaikan jika penyimpanan browser penuh
    }
  }, [data, hydrated, storageKey]);

  // Hitung seluruh baris rumus otomatis
  const computed = useMemo(() => computeKpi(data), [data]);

  const handleCellChange = (
    field: keyof KpiInputData,
    monthIdx: number,
    value: number
  ) => {
    setData((prev) => {
      const nextArr = [...prev[field]] as MonthlyValues;
      nextArr[monthIdx] = value;
      return { ...prev, [field]: nextArr };
    });
  };

  const toggleSectionTable = (key: SectionKey) => {
    setChartsOnlyMode(false);
    setOpenTables((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const toggleAllChartsOnly = () => {
    setChartsOnlyMode((prev) => {
      const next = !prev;
      setOpenTables({
        safety: !next,
        quality: !next,
        delivery: !next,
        cost: !next,
        manpower: !next,
      });
      return next;
    });
  };

  /* --- [7A] DATA UNTUK MASING-MASING GRAFIK (JAN–DEC) --- */
  const safetyWorkData = MONTHS.map((m, i) => ({
    month: m,
    Kejadian: data.workAccident[i],
    Akumulasi: computed.workAccidentAcc[i],
  }));

  const safetyCommuterData = MONTHS.map((m, i) => ({
    month: m,
    Kejadian: data.commuterAccident[i],
    Akumulasi: computed.commuterAccidentAcc[i],
  }));

  const safetyNearMissData = MONTHS.map((m, i) => ({
    month: m,
    Kejadian: data.nearMiss[i],
    Akumulasi: computed.nearMissAcc[i],
  }));

  const qualityClaimData = MONTHS.map((m, i) => ({
    month: m,
    Kejadian: data.customerClaimCount[i],
    "Qty Part": data.customerClaimQty[i],
  }));

  const qualityDefectData = MONTHS.map((m, i) => ({
    month: m,
    Kejadian: data.defectInternalCount[i],
    "Qty Part": data.defectInternalQty[i],
  }));

  const qualityNgData = MONTHS.map((m, i) => ({
    month: m,
    "NG Part (Kg)": data.totalNgPartKg[i],
    "NG Longpipe (Kg)": data.totalNgLongpipeKg[i],
    "Total NG (Kg)": computed.totalBeratNgAllKg[i],
  }));

  const deliveryLengthData = MONTHS.map((m, i) => ({
    month: m,
    "Length Weld": computed.lengthProsesWeldMm[i],
    "Length LongPipe": data.lengthLongpipeMm[i],
    "Total Length": data.totalLengthMm[i],
  }));

  const deliveryPcsData = MONTHS.map((m, i) => ({
    month: m,
    "Finish Comp ASSY": data.finishCompAssyPcs[i],
    "Sub ASSY": data.subAssyPcs[i],
  }));

  const costData = MONTHS.map((m, i) => ({
    month: m,
    "Qty Kaizen": data.qtyKaizen[i],
    Amount: data.costAmount[i],
  }));

  const mpData = MONTHS.map((m, i) => ({
    month: m,
    "Target Attendance":
      data.attendanceRatioPct[i] > 0 ? data.attendanceRatioPct[i] : null,
    Achievement:
      data.achievementRatioPct[i] > 0 ? data.achievementRatioPct[i] : null,
  }));

  // Skala otomatis sumbu Y grafik Man Power agar selisih tipis (misal 98.8% vs 99.8%) terlihat jelas
  const mpActiveValues = [
    ...data.attendanceRatioPct,
    ...data.achievementRatioPct,
  ].filter((v) => v > 0);
  const mpMinVal =
    mpActiveValues.length > 0 ? Math.min(...mpActiveValues) : 95;
  const mpDomainMin = mpMinVal >= 90 ? Math.max(0, Math.floor(mpMinVal - 2)) : 0;

  /* --- [7B] RINGKASAN ANGKA TOTAL YTD UNTUK BADGE KARTU --- */
  const totalWorkAcc = sumArray(data.workAccident);
  const totalCommuterAcc = sumArray(data.commuterAccident);
  const totalNearMiss = sumArray(data.nearMiss);
  const totalClaimQty = sumArray(data.customerClaimQty);
  const totalDefectQty = sumArray(data.defectInternalQty);
  const totalNgKg = sumArray(computed.totalBeratNgAllKg);
  const totalLengthMm = sumArray(data.totalLengthMm);
  const totalPcsAll = sumArray(computed.produksiPcs);
  const totalCostSaving = sumArray(data.costAmount);
  const avgAchievement = avgNonZero(data.achievementRatioPct);

  /* --- [7C] PRESET WARNA KOTAK ANGKA MINI (PILL LABELS) --- */
  const rosePill = useMemo(
    () =>
      createPillLabel({
        fill: "#FFFFFF",
        stroke: "#FDA4AF",
        textColor: "#BE123C",
      }),
    []
  );
  const amberPill = useMemo(
    () =>
      createPillLabel({
        fill: "#FFFFFF",
        stroke: "#FCD34D",
        textColor: "#B45309",
      }),
    []
  );
  const bluePill = useMemo(
    () =>
      createPillLabel({
        fill: "#FFFFFF",
        stroke: "#93C5FD",
        textColor: "#1D4ED8",
      }),
    []
  );
  const navyPill = useMemo(
    () =>
      createPillLabel({
        fill: "#FFFFFF",
        stroke: "#94A3B8",
        textColor: "#0F172A",
      }),
    []
  );
  const emeraldPill = useMemo(
    () =>
      createPillLabel({
        fill: "#FFFFFF",
        stroke: "#6EE7B7",
        textColor: "#047857",
      }),
    []
  );
  // Khusus Production Chart (2 batang bersebelahan): posisi atas-bawah dibedakan agar tidak tumpang tindih
  const emeraldMicroPill = useMemo(
    () =>
      createPillLabel({
        fill: "#FFFFFF",
        stroke: "#6EE7B7",
        textColor: "#047857",
        fontSize: 8,
        offsetY: -16,
      }),
    []
  );
  const yellowMicroPill = useMemo(
    () =>
      createPillLabel({
        fill: "#FFFFFF",
        stroke: "#FACC15",
        textColor: "#854D0E",
        fontSize: 8,
        offsetY: 2,
      }),
    []
  );
  const pctPill = useMemo(
    () =>
      createPillLabel({
        fill: "#FFFFFF",
        stroke: "#93C5FD",
        textColor: "#1E40AF",
        formatter: formatPctPill,
        fontSize: 8.5,
      }),
    []
  );

  const showSection = (key: SectionKey) =>
    activeFilter === "all" || activeFilter === key;

  const isTableVisible = (key: SectionKey) => !chartsOnlyMode && openTables[key];

  // Style teks sumbu: compactAxisTick dipakai di grafik 3-kolom agar 12 bulan tidak saling berhimpit
  const axisTick = { fontSize: 10, fill: THEME_COLORS.axisText };
  const compactAxisTick = { fontSize: 9, fill: THEME_COLORS.axisText };
  const legendStyle = { fontSize: 11, paddingTop: 8 };

  return (
    <div className="mx-auto max-w-7xl space-y-4 sm:space-y-6">
      {/* ==================== HEADER ATAS & TOMBOL KONTROL ==================== */}
      <div className="flex flex-col justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-3.5 shadow-xs sm:flex-row sm:items-center sm:gap-4 sm:px-6 sm:py-4">
        <div className="flex items-start gap-2.5 sm:items-center sm:gap-3">
          <Link
            href="/"
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-slate-200 text-[#0F172A] transition-colors hover:bg-slate-50 sm:h-9 sm:w-9"
            title="Kembali"
          >
            <ArrowLeft className="h-4 w-4" />
          </Link>
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
              <h2 className="text-sm font-bold text-[#0F172A] sm:text-lg">
                KPI Produksi (SQDCM)
              </h2>
              <span className="inline-flex items-center gap-1 rounded-md bg-[#15283F] px-2 py-0.5 text-[11px] font-medium text-white sm:text-xs">
                <Factory className="h-3 w-3" />
                {plantName}
              </span>
              <span className="hidden rounded-md bg-blue-50 px-2 py-0.5 text-xs font-semibold text-[#2563EB] sm:inline-block">
                5 Section · 10 Grafik
              </span>
            </div>
            <p className="mt-0.5 text-[11px] text-[#64748B] sm:text-xs">
              Kotak angka otomatis tampil di atas pucuk grafik agar langsung siap presentasi.
            </p>
          </div>
        </div>

        {/* Tombol Kontrol: Grid 2 kolom rapi di HP, sejajar di Desktop */}
        <div className="grid grid-cols-2 gap-2 sm:flex sm:flex-wrap sm:items-center">
          <select
            value={year}
            onChange={(e) => setYear(e.target.value)}
            className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-2 text-xs font-semibold text-[#0F172A] focus:border-[#2563EB] focus:outline-none sm:w-auto sm:px-3"
          >
            <option value="2025">Tahun 2025</option>
            <option value="2026">Tahun 2026</option>
            <option value="2027">Tahun 2027</option>
          </select>

          <button
            type="button"
            onClick={() => setShowDataLabels((prev) => !prev)}
            className={`inline-flex w-full items-center justify-center gap-1.5 rounded-lg border px-2.5 py-2 text-xs font-semibold transition-colors sm:w-auto sm:px-3 ${
              showDataLabels
                ? "border-[#2563EB] bg-blue-50 text-[#2563EB]"
                : "border-slate-200 bg-white text-[#64748B] hover:bg-slate-50 hover:text-[#0F172A]"
            }`}
            title="Tampilkan atau sembunyikan kotak angka di atas titik grafik"
          >
            <Hash className="h-3.5 w-3.5 shrink-0" />
            <span>Angka: {showDataLabels ? "ON" : "OFF"}</span>
          </button>

          <button
            type="button"
            onClick={() => setData(SAMPLE_KPI_2026)}
            className="inline-flex w-full items-center justify-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 py-2 text-xs font-medium text-[#0F172A] hover:bg-slate-50 sm:w-auto sm:px-3"
            title="Isi dengan data contoh Excel 2026"
          >
            <FileSpreadsheet className="h-3.5 w-3.5 shrink-0 text-[#16A34A]" />
            <span>Data Contoh</span>
          </button>

          <button
            type="button"
            onClick={() => setData(createEmptyKpiData())}
            className="inline-flex w-full items-center justify-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 py-2 text-xs font-medium text-[#DC2626] hover:bg-red-50 sm:w-auto sm:px-3"
            title="Kosongkan semua angka"
          >
            <RotateCcw className="h-3.5 w-3.5 shrink-0" />
            <span>Reset</span>
          </button>

          <button
            type="button"
            onClick={toggleAllChartsOnly}
            className={`col-span-2 inline-flex w-full items-center justify-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors sm:col-span-1 sm:w-auto ${
              chartsOnlyMode
                ? "bg-[#2563EB] text-white hover:bg-[#1D4ED8]"
                : "bg-[#15283F] text-white hover:bg-[#1E3A5F]"
            }`}
          >
            {chartsOnlyMode ? (
              <>
                <Eye className="h-3.5 w-3.5" />
                Tampilkan Tabel
              </>
            ) : (
              <>
                <EyeOff className="h-3.5 w-3.5" />
                Mode Grafik Saja
              </>
            )}
          </button>
        </div>
      </div>

      {/* ==================== TAB FILTER 5 SECTION (SWIPEABLE DI HP) ==================== */}
      <div className="flex flex-nowrap items-center gap-2 overflow-x-auto pb-1 [scrollbar-width:none] [-ms-overflow-style:none] sm:flex-wrap sm:overflow-visible sm:pb-0 [&::-webkit-scrollbar]:hidden">
        {(
          [
            { key: "all", label: "Semua (5)" },
            { key: "safety", label: "1. Safety" },
            { key: "quality", label: "2. Quality" },
            { key: "delivery", label: "3. Delivery" },
            { key: "cost", label: "4. Cost" },
            { key: "manpower", label: "5. Man Power" },
          ] as const
        ).map((tab) => (
          <button
            key={tab.key}
            type="button"
            onClick={() => setActiveFilter(tab.key)}
            className={`shrink-0 rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors sm:px-3.5 ${
              activeFilter === tab.key
                ? "bg-[#2563EB] text-white shadow-xs"
                : "border border-slate-200 bg-white text-[#64748B] hover:text-[#0F172A]"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* ========================================================================
       * SECTION 1: SAFETY (3 GRAFIK: Kecelakaan Kerja, Commuter, Near Miss)
       * ======================================================================== */}
      {showSection("safety") && (
        <section className="space-y-3.5 rounded-2xl border border-slate-200/80 bg-white p-3 sm:space-y-4 sm:p-5">
          {/* Header Section 1 */}
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2.5">
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#15283F] text-white">
                <ShieldAlert className="h-4 w-4" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-[#15283F] sm:text-base">
                  1. Safety
                </h3>
                <p className="text-[11px] text-[#64748B] sm:text-xs">
                  Tren insiden bulanan & akumulasi tahun berjalan (YTD)
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => toggleSectionTable("safety")}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-[11px] font-semibold text-[#15283F] hover:bg-slate-50 sm:px-3 sm:text-xs"
            >
              {isTableVisible("safety") ? (
                <>
                  <ChevronUp className="h-3.5 w-3.5" /> Tutup Tabel
                </>
              ) : (
                <>
                  <ChevronDown className="h-3.5 w-3.5" /> Buka Tabel
                </>
              )}
            </button>
          </div>

          {/* Tabel Input Section 1 */}
          {isTableVisible("safety") && (
            <KpiTable
              title="Input Safety (Jan – Dec)"
              data={data}
              onChange={handleCellChange}
              rows={[
                { type: "input", label: "Kecelakaan Kerja — Kejadian", field: "workAccident" },
                { type: "formula", label: "Kecelakaan Kerja — Akumulasi", values: computed.workAccidentAcc },
                { type: "input", label: "Commuter Accident — Kejadian", field: "commuterAccident" },
                { type: "formula", label: "Commuter Accident — Akumulasi", values: computed.commuterAccidentAcc },
                { type: "input", label: "Near Miss — Kejadian", field: "nearMiss" },
                { type: "formula", label: "Near Miss — Akumulasi", values: computed.nearMissAcc },
              ]}
            />
          )}

          {/* 3 Grafik Section 1 */}
          <div className="grid grid-cols-1 gap-3.5 sm:gap-4 lg:grid-cols-3">
            {/* Grafik 1.1: Kecelakaan Kerja */}
            <ChartCard
              title="Kecelakaan Kerja"
              subtitle="Kejadian bulanan vs Akumulasi"
              badgeLabel="Total YTD"
              badgeValue={`${totalWorkAcc} Kasus`}
              badgeTone={totalWorkAcc > 0 ? "rose" : "emerald"}
            >
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={safetyWorkData} margin={{ top: 28, right: 10, left: 0, bottom: 0 }}>
                  <defs>
                    <linearGradient id="gradAccWork" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor={THEME_COLORS.safetyWorkAcc} stopOpacity={0.22} />
                      <stop offset="95%" stopColor={THEME_COLORS.safetyWorkAcc} stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke={THEME_COLORS.gridLine} vertical={false} />
                  <XAxis dataKey="month" interval={0} tick={compactAxisTick} axisLine={false} tickLine={false} />
                  <YAxis width={24} allowDecimals={false} tick={axisTick} axisLine={false} tickLine={false} />
                  <Tooltip content={<CustomTooltip suffix=" kasus" />} />
                  <Legend wrapperStyle={legendStyle} iconType="circle" />
                  <Area
                    type="monotone"
                    dataKey="Akumulasi"
                    stroke={THEME_COLORS.safetyWorkAcc}
                    strokeWidth={2.5}
                    fill="url(#gradAccWork)"
                    dot={{ r: 3, fill: "#FFFFFF", stroke: THEME_COLORS.safetyWorkAcc, strokeWidth: 2 }}
                    activeDot={{ r: 5 }}
                  >
                    {showDataLabels && <LabelList dataKey="Akumulasi" content={rosePill} />}
                  </Area>
                  <Area
                    type="monotone"
                    dataKey="Kejadian"
                    stroke={THEME_COLORS.safetyIncident}
                    strokeWidth={2}
                    fill="none"
                    dot={{ r: 3, fill: THEME_COLORS.safetyIncident }}
                    activeDot={{ r: 5 }}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </ChartCard>

            {/* Grafik 1.2: Commuter Accident */}
            <ChartCard
              title="Commuter Accident"
              subtitle="Kejadian bulanan vs Akumulasi"
              badgeLabel="Total YTD"
              badgeValue={`${totalCommuterAcc} Kasus`}
              badgeTone={totalCommuterAcc > 0 ? "amber" : "emerald"}
            >
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={safetyCommuterData} margin={{ top: 28, right: 10, left: 0, bottom: 0 }}>
                  <defs>
                    <linearGradient id="gradAccComm" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor={THEME_COLORS.safetyCommAcc} stopOpacity={0.24} />
                      <stop offset="95%" stopColor={THEME_COLORS.safetyCommAcc} stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke={THEME_COLORS.gridLine} vertical={false} />
                  <XAxis dataKey="month" interval={0} tick={compactAxisTick} axisLine={false} tickLine={false} />
                  <YAxis width={24} allowDecimals={false} tick={axisTick} axisLine={false} tickLine={false} />
                  <Tooltip content={<CustomTooltip suffix=" kasus" />} />
                  <Legend wrapperStyle={legendStyle} iconType="circle" />
                  <Area
                    type="monotone"
                    dataKey="Akumulasi"
                    stroke={THEME_COLORS.safetyCommAcc}
                    strokeWidth={2.5}
                    fill="url(#gradAccComm)"
                    dot={{ r: 3, fill: "#FFFFFF", stroke: THEME_COLORS.safetyCommAcc, strokeWidth: 2 }}
                    activeDot={{ r: 5 }}
                  >
                    {showDataLabels && <LabelList dataKey="Akumulasi" content={amberPill} />}
                  </Area>
                  <Area
                    type="monotone"
                    dataKey="Kejadian"
                    stroke={THEME_COLORS.safetyIncident}
                    strokeWidth={2}
                    fill="none"
                    dot={{ r: 3, fill: THEME_COLORS.safetyIncident }}
                    activeDot={{ r: 5 }}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </ChartCard>

            {/* Grafik 1.3: Near Miss */}
            <ChartCard
              title="Near Miss"
              subtitle="Kejadian bulanan vs Akumulasi"
              badgeLabel="Total YTD"
              badgeValue={`${totalNearMiss} Kasus`}
              badgeTone="blue"
            >
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={safetyNearMissData} margin={{ top: 28, right: 10, left: 0, bottom: 0 }}>
                  <defs>
                    <linearGradient id="gradAccNear" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor={THEME_COLORS.safetyNearAcc} stopOpacity={0.24} />
                      <stop offset="95%" stopColor={THEME_COLORS.safetyNearAcc} stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke={THEME_COLORS.gridLine} vertical={false} />
                  <XAxis dataKey="month" interval={0} tick={compactAxisTick} axisLine={false} tickLine={false} />
                  <YAxis width={24} allowDecimals={false} tick={axisTick} axisLine={false} tickLine={false} />
                  <Tooltip content={<CustomTooltip suffix=" kasus" />} />
                  <Legend wrapperStyle={legendStyle} iconType="circle" />
                  <Area
                    type="monotone"
                    dataKey="Akumulasi"
                    stroke={THEME_COLORS.safetyNearAcc}
                    strokeWidth={2.5}
                    fill="url(#gradAccNear)"
                    dot={{ r: 3, fill: "#FFFFFF", stroke: THEME_COLORS.safetyNearAcc, strokeWidth: 2 }}
                    activeDot={{ r: 5 }}
                  >
                    {showDataLabels && <LabelList dataKey="Akumulasi" content={bluePill} />}
                  </Area>
                  <Area
                    type="monotone"
                    dataKey="Kejadian"
                    stroke="#15283F"
                    strokeWidth={2}
                    fill="none"
                    dot={{ r: 3, fill: "#15283F" }}
                    activeDot={{ r: 5 }}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </ChartCard>
          </div>
        </section>
      )}

      {/* ========================================================================
       * SECTION 2: QUALITY (3 GRAFIK: Customer Claim, Defect Internal, NG Scrap)
       * ======================================================================== */}
      {showSection("quality") && (
        <section className="space-y-3.5 rounded-2xl border border-slate-200/80 bg-white p-3 sm:space-y-4 sm:p-5">
          {/* Header Section 2 */}
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2.5">
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#15283F] text-white">
                <Award className="h-4 w-4" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-[#15283F] sm:text-base">
                  2. Quality
                </h3>
                <p className="text-[11px] text-[#64748B] sm:text-xs">
                  Customer Claim, Defect Internal (Temuan QC), dan Scrap NG Part (Kg)
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => toggleSectionTable("quality")}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-[11px] font-semibold text-[#15283F] hover:bg-slate-50 sm:px-3 sm:text-xs"
            >
              {isTableVisible("quality") ? (
                <>
                  <ChevronUp className="h-3.5 w-3.5" /> Tutup Tabel
                </>
              ) : (
                <>
                  <ChevronDown className="h-3.5 w-3.5" /> Buka Tabel
                </>
              )}
            </button>
          </div>

          {/* Tabel Input Section 2 */}
          {isTableVisible("quality") && (
            <div className="space-y-3">
              <KpiTable
                title="Customer Claim & Defect Internal (Temuan QC)"
                data={data}
                onChange={handleCellChange}
                rows={[
                  { type: "input", label: "Customer Claim — Kejadian", field: "customerClaimCount" },
                  { type: "input", label: "Customer Claim — Qty Part", field: "customerClaimQty" },
                  { type: "input", label: "Defect Internal — Kejadian", field: "defectInternalCount" },
                  { type: "input", label: "Defect Internal — Qty Part", field: "defectInternalQty" },
                ]}
              />
              <KpiTable
                title="NG Part (Scrap) — Baris Biru Otomatis Terhubung dari Section 3 Delivery"
                data={data}
                onChange={handleCellChange}
                rows={[
                  { type: "formula", label: "Produksi (Pcs)", values: computed.produksiPcs, hint: "= Finish Comp ASSY + Sub ASSY" },
                  { type: "formula", label: "OK Part (Pcs)", values: computed.okPartPcs, hint: "= Produksi - NG Part" },
                  { type: "input", label: "NG Part (Pcs)", field: "ngPartPcs" },
                  { type: "input", label: "Total NG Part (Kg)", field: "totalNgPartKg" },
                  { type: "formula", label: "Produksi Longpipe (mm)", values: computed.produksiLongpipeMm, hint: "= Length LongPipe (Delivery)" },
                  { type: "formula", label: "OK Longpipe (mm)", values: computed.okLongpipeMm, hint: "= Produksi Longpipe - NG Longpipe" },
                  { type: "input", label: "NG Longpipe (mm)", field: "ngLongpipeMm" },
                  { type: "input", label: "Total NG Longpipe (Kg)", field: "totalNgLongpipeKg" },
                  { type: "formula", label: "Total Berat NG All (Kg)", values: computed.totalBeratNgAllKg, decimals: 2, hint: "= Total NG Part (Kg) + Total NG Longpipe (Kg)" },
                ]}
              />
            </div>
          )}

          {/* 3 Grafik Section 2 */}
          <div className="grid grid-cols-1 gap-3.5 sm:gap-4 lg:grid-cols-3">
            {/* Grafik 2.1: Customer Claim */}
            <ChartCard
              title="Customer Claim"
              subtitle="Bar: Kejadian · Kotak: Qty Part"
              badgeLabel="Total Qty"
              badgeValue={`${formatNumber(totalClaimQty)} Pcs`}
              badgeTone="amber"
            >
              <ResponsiveContainer width="100%" height="100%">
                <ComposedChart data={qualityClaimData} margin={{ top: 28, right: 4, left: 0, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke={THEME_COLORS.gridLine} vertical={false} />
                  <XAxis dataKey="month" interval={0} tick={compactAxisTick} axisLine={false} tickLine={false} />
                  <YAxis yAxisId="left" width={24} allowDecimals={false} tick={axisTick} axisLine={false} tickLine={false} />
                  <YAxis yAxisId="right" width={26} orientation="right" tick={axisTick} axisLine={false} tickLine={false} />
                  <Tooltip content={<CustomTooltip />} />
                  <Legend wrapperStyle={legendStyle} iconType="circle" />
                  <Bar yAxisId="left" dataKey="Kejadian" fill={THEME_COLORS.claimBar} radius={[5, 5, 0, 0]} maxBarSize={22} />
                  <Line
                    yAxisId="right"
                    type="monotone"
                    dataKey="Qty Part"
                    stroke={THEME_COLORS.claimLine}
                    strokeWidth={2.5}
                    dot={{ r: 3, fill: "#FFFFFF", stroke: THEME_COLORS.claimLine, strokeWidth: 2 }}
                    activeDot={{ r: 5 }}
                  >
                    {showDataLabels && <LabelList dataKey="Qty Part" content={rosePill} />}
                  </Line>
                </ComposedChart>
              </ResponsiveContainer>
            </ChartCard>

            {/* Grafik 2.2: Defect Internal (Temuan QC) */}
            <ChartCard
              title="Defect Internal (Temuan QC)"
              subtitle="Bar: Kejadian · Kotak: Qty Part"
              badgeLabel="Total Qty"
              badgeValue={`${formatNumber(totalDefectQty)} Pcs`}
              badgeTone="slate"
            >
              <ResponsiveContainer width="100%" height="100%">
                <ComposedChart data={qualityDefectData} margin={{ top: 28, right: 4, left: 0, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke={THEME_COLORS.gridLine} vertical={false} />
                  <XAxis dataKey="month" interval={0} tick={compactAxisTick} axisLine={false} tickLine={false} />
                  <YAxis yAxisId="left" width={24} allowDecimals={false} tick={axisTick} axisLine={false} tickLine={false} />
                  <YAxis yAxisId="right" width={26} orientation="right" tick={axisTick} axisLine={false} tickLine={false} />
                  <Tooltip content={<CustomTooltip />} />
                  <Legend wrapperStyle={legendStyle} iconType="circle" />
                  <Bar yAxisId="left" dataKey="Kejadian" fill={THEME_COLORS.defectBar} radius={[5, 5, 0, 0]} maxBarSize={22} />
                  <Line
                    yAxisId="right"
                    type="monotone"
                    dataKey="Qty Part"
                    stroke={THEME_COLORS.defectLine}
                    strokeWidth={2.5}
                    dot={{ r: 3, fill: "#FFFFFF", stroke: THEME_COLORS.defectLine, strokeWidth: 2 }}
                    activeDot={{ r: 5 }}
                  >
                    {showDataLabels && <LabelList dataKey="Qty Part" content={amberPill} />}
                  </Line>
                </ComposedChart>
              </ResponsiveContainer>
            </ChartCard>

            {/* Grafik 2.3: NG Part Scrap (Kg) */}
            <ChartCard
              title="NG Part Scrap (Kg)"
              subtitle="Bar: NG Part & Longpipe · Kotak: Total NG (Kg)"
              badgeLabel="Total NG"
              badgeValue={`${formatNumber(totalNgKg, 1)} Kg`}
              badgeTone="rose"
            >
              <ResponsiveContainer width="100%" height="100%">
                <ComposedChart data={qualityNgData} margin={{ top: 28, right: 8, left: 0, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke={THEME_COLORS.gridLine} vertical={false} />
                  <XAxis dataKey="month" interval={0} tick={compactAxisTick} axisLine={false} tickLine={false} />
                  <YAxis width={34} tick={axisTick} axisLine={false} tickLine={false} />
                  <Tooltip content={<CustomTooltip suffix=" Kg" decimals={1} />} />
                  <Legend wrapperStyle={legendStyle} iconType="circle" />
                  <Bar dataKey="NG Part (Kg)" fill={THEME_COLORS.ngPartBar} radius={[4, 4, 0, 0]} maxBarSize={14} />
                  <Bar dataKey="NG Longpipe (Kg)" fill={THEME_COLORS.ngLongpipeBar} radius={[4, 4, 0, 0]} maxBarSize={14} />
                  <Line
                    type="monotone"
                    dataKey="Total NG (Kg)"
                    stroke={THEME_COLORS.ngTotalLine}
                    strokeWidth={2.5}
                    dot={{ r: 3, fill: "#FFFFFF", stroke: THEME_COLORS.ngTotalLine, strokeWidth: 2 }}
                    activeDot={{ r: 5 }}
                  >
                    {showDataLabels && <LabelList dataKey="Total NG (Kg)" content={navyPill} />}
                  </Line>
                </ComposedChart>
              </ResponsiveContainer>
            </ChartCard>
          </div>
        </section>
      )}

      {/* ========================================================================
       * SECTION 3: DELIVERY (2 GRAFIK: Length Production & Production Chart ASSY)
       * ======================================================================== */}
      {showSection("delivery") && (
        <section className="space-y-3.5 rounded-2xl border border-slate-200/80 bg-white p-3 sm:space-y-4 sm:p-5">
          {/* Header Section 3 */}
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2.5">
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#15283F] text-white">
                <Truck className="h-4 w-4" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-[#15283F] sm:text-base">
                  3. Delivery (Pencapaian Produksi)
                </h3>
                <p className="text-[11px] text-[#64748B] sm:text-xs">
                  Output panjang produksi (mm) dan kuantitas unit ASSY (pcs)
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => toggleSectionTable("delivery")}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-[11px] font-semibold text-[#15283F] hover:bg-slate-50 sm:px-3 sm:text-xs"
            >
              {isTableVisible("delivery") ? (
                <>
                  <ChevronUp className="h-3.5 w-3.5" /> Tutup Tabel
                </>
              ) : (
                <>
                  <ChevronDown className="h-3.5 w-3.5" /> Buka Tabel
                </>
              )}
            </button>
          </div>

          {/* Tabel Input Section 3 */}
          {isTableVisible("delivery") && (
            <KpiTable
              title="Input Pencapaian Produksi"
              data={data}
              onChange={handleCellChange}
              rows={[
                { type: "input", label: "Length LongPipe (mm)", field: "lengthLongpipeMm" },
                { type: "formula", label: "Length Proses Weld (mm)", values: computed.lengthProsesWeldMm, hint: "= Total Length - Length LongPipe" },
                { type: "input", label: "Finish Comp ASSY (pcs)", field: "finishCompAssyPcs" },
                { type: "input", label: "Sub ASSY (pcs)", field: "subAssyPcs" },
                { type: "input", label: "Total Length (mm)", field: "totalLengthMm" },
              ]}
            />
          )}

          {/* 2 Grafik Section 3 */}
          <div className="grid grid-cols-1 gap-3.5 sm:gap-4 lg:grid-cols-2">
            {/* Grafik 3.1: Length Production */}
            <ChartCard
              title={`Length Production (${year})`}
              subtitle="Stacked Bar: Weld & LongPipe · Kotak: Total Length (mm)"
              badgeLabel="Total YTD"
              badgeValue={`${compactAxis(totalLengthMm)} mm`}
              badgeTone="blue"
            >
              <ResponsiveContainer width="100%" height="100%">
                <ComposedChart data={deliveryLengthData} margin={{ top: 28, right: 16, left: -8, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke={THEME_COLORS.gridLine} vertical={false} />
                  <XAxis dataKey="month" interval={0} tick={axisTick} axisLine={false} tickLine={false} />
                  <YAxis tickFormatter={compactAxis} tick={axisTick} axisLine={false} tickLine={false} />
                  <Tooltip content={<CustomTooltip suffix=" mm" />} />
                  <Legend wrapperStyle={legendStyle} iconType="circle" />
                  <Bar
                    stackId="len"
                    dataKey="Length Weld"
                    fill={THEME_COLORS.lengthWeldBar}
                    maxBarSize={26}
                  />
                  <Bar
                    stackId="len"
                    dataKey="Length LongPipe"
                    fill={THEME_COLORS.lengthLongpipeBar}
                    radius={[5, 5, 0, 0]}
                    maxBarSize={26}
                  />
                  <Line
                    type="monotone"
                    dataKey="Total Length"
                    stroke={THEME_COLORS.lengthTotalLine}
                    strokeWidth={2.5}
                    dot={{ r: 3.5, fill: "#FFFFFF", stroke: "#0F172A", strokeWidth: 2 }}
                    activeDot={{ r: 5 }}
                  >
                    {showDataLabels && <LabelList dataKey="Total Length" content={navyPill} />}
                  </Line>
                </ComposedChart>
              </ResponsiveContainer>
            </ChartCard>

            {/* Grafik 3.2: Production Chart (Pcs) */}
            <ChartCard
              title={`Production Chart ${plantName} (${year})`}
              subtitle="Perbandingan Finish Comp ASSY vs Sub ASSY (Pcs)"
              badgeLabel="Total Output"
              badgeValue={`${compactAxis(totalPcsAll)} Pcs`}
              badgeTone="emerald"
            >
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={deliveryPcsData} margin={{ top: 38, right: 12, left: -8, bottom: 0 }} barGap={4}>
                  <CartesianGrid strokeDasharray="3 3" stroke={THEME_COLORS.gridLine} vertical={false} />
                  <XAxis dataKey="month" interval={0} tick={axisTick} axisLine={false} tickLine={false} />
                  <YAxis tickFormatter={compactAxis} tick={axisTick} axisLine={false} tickLine={false} />
                  <Tooltip content={<CustomTooltip suffix=" pcs" />} />
                  <Legend wrapperStyle={legendStyle} iconType="circle" />
                  <Bar dataKey="Finish Comp ASSY" fill={THEME_COLORS.finishAssyBar} radius={[5, 5, 0, 0]} maxBarSize={18}>
                    {showDataLabels && <LabelList dataKey="Finish Comp ASSY" content={emeraldMicroPill} />}
                  </Bar>
                  <Bar dataKey="Sub ASSY" fill={THEME_COLORS.subAssyBar} radius={[5, 5, 0, 0]} maxBarSize={18}>
                    {showDataLabels && <LabelList dataKey="Sub ASSY" content={yellowMicroPill} />}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </ChartCard>
          </div>
        </section>
      )}

      {/* ========================================================================
       * SECTION 4: COST (1 GRAFIK: Cost Reduction & Kaizen)
       * ======================================================================== */}
      {showSection("cost") && (
        <section className="space-y-3.5 rounded-2xl border border-slate-200/80 bg-white p-3 sm:space-y-4 sm:p-5">
          {/* Header Section 4 */}
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2.5">
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#15283F] text-white">
                <Coins className="h-4 w-4" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-[#15283F] sm:text-base">
                  4. Cost (Cost Reduction)
                </h3>
                <p className="text-[11px] text-[#64748B] sm:text-xs">
                  Jumlah aktivitas Kaizen & realisasi penghematan biaya (Rp)
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => toggleSectionTable("cost")}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-[11px] font-semibold text-[#15283F] hover:bg-slate-50 sm:px-3 sm:text-xs"
            >
              {isTableVisible("cost") ? (
                <>
                  <ChevronUp className="h-3.5 w-3.5" /> Tutup Tabel
                </>
              ) : (
                <>
                  <ChevronDown className="h-3.5 w-3.5" /> Buka Tabel
                </>
              )}
            </button>
          </div>

          {/* Tabel Input Section 4 */}
          {isTableVisible("cost") && (
            <KpiTable
              title="Input Cost Reduction & Kaizen"
              data={data}
              onChange={handleCellChange}
              rows={[
                { type: "input", label: "Qty Kaizen", field: "qtyKaizen" },
                { type: "input", label: "Amount (Rp)", field: "costAmount" },
                { type: "formula", label: "Accumulation (Rp)", values: computed.costAccumulation },
              ]}
            />
          )}

          {/* Grafik 4.1: Cost Reduction */}
          <ChartCard
            title={`Cost Reduction ${year}`}
            subtitle="Bar: Qty Kaizen · Kotak: Penghematan Bulanan (Rp)"
            badgeLabel="Total Saving YTD"
            badgeValue={`Rp ${compactAxis(totalCostSaving)}`}
            badgeTone="emerald"
          >
            <ResponsiveContainer width="100%" height="100%">
              <ComposedChart data={costData} margin={{ top: 28, right: 16, left: -16, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke={THEME_COLORS.gridLine} vertical={false} />
                <XAxis dataKey="month" interval={0} tick={axisTick} axisLine={false} tickLine={false} />
                <YAxis yAxisId="left" allowDecimals={false} tick={axisTick} axisLine={false} tickLine={false} />
                <YAxis yAxisId="right" orientation="right" tickFormatter={compactAxis} tick={axisTick} axisLine={false} tickLine={false} />
                <Tooltip content={<CustomTooltip />} />
                <Legend wrapperStyle={legendStyle} iconType="circle" />
                <Bar yAxisId="left" dataKey="Qty Kaizen" fill={THEME_COLORS.kaizenBar} radius={[6, 6, 0, 0]} maxBarSize={28} />
                <Line
                  yAxisId="right"
                  type="monotone"
                  dataKey="Amount"
                  stroke={THEME_COLORS.costAmountLine}
                  strokeWidth={2.5}
                  dot={{ r: 3.5, fill: "#FFFFFF", stroke: THEME_COLORS.costAmountLine, strokeWidth: 2 }}
                  activeDot={{ r: 5 }}
                >
                  {showDataLabels && <LabelList dataKey="Amount" content={emeraldPill} />}
                </Line>
              </ComposedChart>
            </ResponsiveContainer>
          </ChartCard>
        </section>
      )}

      {/* ========================================================================
       * SECTION 5: MAN POWER (1 GRAFIK: Ratio Kehadiran MP)
       * ======================================================================== */}
      {showSection("manpower") && (
        <section className="space-y-3.5 rounded-2xl border border-slate-200/80 bg-white p-3 sm:space-y-4 sm:p-5">
          {/* Header Section 5 */}
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2.5">
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#15283F] text-white">
                <Users className="h-4 w-4" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-[#15283F] sm:text-base">
                  5. Man Power (Ratio Kehadiran MP)
                </h3>
                <p className="text-[11px] text-[#64748B] sm:text-xs">
                  Skala fokus otomatis di rentang aktual agar selisih pencapaian terlihat jelas
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => toggleSectionTable("manpower")}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-[11px] font-semibold text-[#15283F] hover:bg-slate-50 sm:px-3 sm:text-xs"
            >
              {isTableVisible("manpower") ? (
                <>
                  <ChevronUp className="h-3.5 w-3.5" /> Tutup Tabel
                </>
              ) : (
                <>
                  <ChevronDown className="h-3.5 w-3.5" /> Buka Tabel
                </>
              )}
            </button>
          </div>

          {/* Tabel Input Section 5 */}
          {isTableVisible("manpower") && (
            <KpiTable
              title="Input Ratio Kehadiran MP (%)"
              data={data}
              onChange={handleCellChange}
              rows={[
                { type: "input", label: "Attendance Ratio (%)", field: "attendanceRatioPct", step: "0.01" },
                { type: "input", label: "Achievement Ratio (%)", field: "achievementRatioPct", step: "0.01" },
              ]}
            />
          )}

          {/* Grafik 5.1: Ratio Kehadiran MP */}
          <ChartCard
            title="Ratio Kehadiran MP (%)"
            subtitle="Perbandingan Target Attendance vs Achievement aktual"
            badgeLabel="Rata-rata"
            badgeValue={`${formatNumber(avgAchievement, 2)}%`}
            badgeTone={avgAchievement >= 99 ? "emerald" : "amber"}
          >
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={mpData} margin={{ top: 28, right: 16, left: -12, bottom: 0 }} barGap={4}>
                <CartesianGrid strokeDasharray="3 3" stroke={THEME_COLORS.gridLine} vertical={false} />
                <XAxis dataKey="month" interval={0} tick={axisTick} axisLine={false} tickLine={false} />
                <YAxis
                  domain={[mpDomainMin, 100.5]}
                  tick={axisTick}
                  axisLine={false}
                  tickLine={false}
                  unit="%"
                />
                <Tooltip content={<CustomTooltip suffix="%" decimals={2} />} />
                <Legend wrapperStyle={legendStyle} iconType="circle" />
                <ReferenceLine
                  y={99}
                  stroke="#64748B"
                  strokeDasharray="4 4"
                  label={{ value: "Target 99%", position: "insideTopRight", fontSize: 10, fill: "#475569" }}
                />
                <Bar dataKey="Target Attendance" fill={THEME_COLORS.mpTargetBar} radius={[5, 5, 0, 0]} maxBarSize={18} />
                <Bar dataKey="Achievement" fill={THEME_COLORS.mpAchieveBar} radius={[5, 5, 0, 0]} maxBarSize={18}>
                  {showDataLabels && <LabelList dataKey="Achievement" content={pctPill} />}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </ChartCard>
        </section>
      )}

      {/* ==================== TOMBOL CEPAT DI BAGIAN BAWAH ==================== */}
      {!chartsOnlyMode && (
        <div className="flex justify-end">
          <button
            type="button"
            onClick={toggleAllChartsOnly}
            className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#2563EB] px-5 py-2.5 text-xs font-semibold text-white shadow-md transition-colors hover:bg-[#1D4ED8] sm:w-auto"
          >
            <Calculator className="h-4 w-4" />
            Selesai Input — Tampilkan Grafik Saja
          </button>
        </div>
      )}
    </div>
  );
}