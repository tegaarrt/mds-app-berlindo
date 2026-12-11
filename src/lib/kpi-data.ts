export const MONTHS = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
] as const;

export type MonthlyValues = [
  number,
  number,
  number,
  number,
  number,
  number,
  number,
  number,
  number,
  number,
  number,
  number,
];

export interface KpiInputData {
  // 1. Safety (Input manual)
  workAccident: MonthlyValues;
  commuterAccident: MonthlyValues;
  nearMiss: MonthlyValues;

  // 2. Quality (Input manual)
  customerClaimCount: MonthlyValues;
  customerClaimQty: MonthlyValues;
  defectInternalCount: MonthlyValues;
  defectInternalQty: MonthlyValues;
  ngPartPcs: MonthlyValues;
  totalNgPartKg: MonthlyValues;
  ngLongpipeMm: MonthlyValues;
  totalNgLongpipeKg: MonthlyValues;

  // 3. Delivery (Input manual)
  lengthLongpipeMm: MonthlyValues;
  lengthProsesWeldMm: MonthlyValues;
  finishCompAssyPcs: MonthlyValues;
  subAssyPcs: MonthlyValues;

  // 4. Cost (Input manual)
  qtyKaizen: MonthlyValues;
  costAmount: MonthlyValues;

  // 5. Man Power (Input manual dalam persen, misal 99 atau 99.57)
  attendanceRatioPct: MonthlyValues;
  achievementRatioPct: MonthlyValues;
}

export interface KpiComputedData {
  // Rumus Safety
  workAccidentAcc: number[];
  commuterAccidentAcc: number[];
  nearMissAcc: number[];

  // Rumus Quality (terhubung otomatis dari Delivery)
  produksiPcs: number[];
  okPartPcs: number[];
  produksiLongpipeMm: number[];
  okLongpipeMm: number[];
  totalBeratNgAllKg: number[];

  // Rumus Delivery
  totalLengthMm: number[];

  // Rumus Cost
  costAccumulation: number[];
}

export function createZeroMonths(): MonthlyValues {
  return [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0];
}

export function createEmptyKpiData(): KpiInputData {
  return {
    workAccident: createZeroMonths(),
    commuterAccident: createZeroMonths(),
    nearMiss: createZeroMonths(),
    customerClaimCount: createZeroMonths(),
    customerClaimQty: createZeroMonths(),
    defectInternalCount: createZeroMonths(),
    defectInternalQty: createZeroMonths(),
    ngPartPcs: createZeroMonths(),
    totalNgPartKg: createZeroMonths(),
    ngLongpipeMm: createZeroMonths(),
    totalNgLongpipeKg: createZeroMonths(),
    lengthLongpipeMm: createZeroMonths(),
    lengthProsesWeldMm: createZeroMonths(),
    finishCompAssyPcs: createZeroMonths(),
    subAssyPcs: createZeroMonths(),
    qtyKaizen: createZeroMonths(),
    costAmount: createZeroMonths(),
    attendanceRatioPct: createZeroMonths(),
    achievementRatioPct: createZeroMonths(),
  };
}

// Data contoh resmi dari GRAPH KPI PRODUKSI WELDING.xlsx (Graph 2026)
export const SAMPLE_KPI_2026: KpiInputData = {
  workAccident: [0, 1, 0, 1, 1, 0, 0, 0, 0, 0, 0, 0],
  commuterAccident: [0, 1, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0],
  nearMiss: [0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0],

  customerClaimCount: [1, 2, 1, 5, 4, 4, 3, 3, 2, 0, 0, 0],
  customerClaimQty: [1, 2, 1, 26, 9, 9, 10, 3, 2, 0, 0, 0],
  defectInternalCount: [0, 1, 1, 0, 2, 7, 0, 0, 0, 0, 0, 0],
  defectInternalQty: [0, 20, 15, 0, 5, 50, 0, 0, 0, 0, 0, 0],

  ngPartPcs: [7178, 6617, 9396, 5465, 5891, 6017, 4765, 6353, 3048, 0, 0, 0],
  totalNgPartKg: [608.46, 612.93, 678.35, 511.21, 417.37, 605.71, 481.12, 489.25, 565.75, 0, 0, 0],
  ngLongpipeMm: [106500, 114500, 244000, 210000, 107071, 247867, 404980, 160883, 318000, 0, 0, 0],
  totalNgLongpipeKg: [101, 99, 255, 246, 92, 365, 441, 233, 321, 0, 0, 0],

  lengthLongpipeMm: [26850643, 29550455, 19075872, 37729036, 35385010, 36646916, 48083519, 36277701, 33383712, 0, 0, 0],
  lengthProsesWeldMm: [49478591, 53539582, 41660177, 51116939, 36476285, 41152954, 42325122, 38961149, 56229250, 0, 0, 0],
  finishCompAssyPcs: [735259, 834540, 572796, 879804, 788914, 828155, 979219, 772624, 969853, 0, 0, 0],
  subAssyPcs: [773182, 863098, 592529, 923441, 801005, 847379, 1025535, 823094, 1010193, 0, 0, 0],

  qtyKaizen: [0, 1, 0, 2, 2, 2, 0, 1, 0, 0, 0, 0],
  costAmount: [0, 912000, 0, 6626367, 3533544, 7080121, 0, 842283, 0, 0, 0, 0],

  attendanceRatioPct: [99, 99, 99, 99, 99, 99, 99, 99, 99, 0, 0, 0],
  achievementRatioPct: [99.57, 98.86, 99.14, 99.71, 99.66, 99.8, 99.32, 99.58, 99.72, 0, 0, 0],
};

function cumulative(values: number[]): number[] {
  let running = 0;
  return values.map((v) => {
    running += Number.isFinite(v) ? v : 0;
    return Number(running.toFixed(2));
  });
}

export function computeKpi(data: KpiInputData): KpiComputedData {
  const produksiPcs = MONTHS.map(
    (_, i) => data.finishCompAssyPcs[i] + data.subAssyPcs[i]
  );
  const okPartPcs = MONTHS.map((_, i) => produksiPcs[i] - data.ngPartPcs[i]);
  const produksiLongpipeMm = MONTHS.map((_, i) => data.lengthLongpipeMm[i]);
  const okLongpipeMm = MONTHS.map(
    (_, i) => produksiLongpipeMm[i] - data.ngLongpipeMm[i]
  );
  const totalBeratNgAllKg = MONTHS.map((_, i) =>
    Number((data.totalNgPartKg[i] + data.totalNgLongpipeKg[i]).toFixed(2))
  );
  const totalLengthMm = MONTHS.map(
    (_, i) => data.lengthLongpipeMm[i] + data.lengthProsesWeldMm[i]
  );

  return {
    workAccidentAcc: cumulative(data.workAccident),
    commuterAccidentAcc: cumulative(data.commuterAccident),
    nearMissAcc: cumulative(data.nearMiss),
    produksiPcs,
    okPartPcs,
    produksiLongpipeMm,
    okLongpipeMm,
    totalBeratNgAllKg,
    totalLengthMm,
    costAccumulation: cumulative(data.costAmount),
  };
}

export function formatNumber(val: number, decimals = 0): string {
  return new Intl.NumberFormat("id-ID", {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  }).format(Number.isFinite(val) ? val : 0);
}