'use strict';

// Adapter backed by self-contained calculator-kit runtime & descriptor (R236 single-repo).
const _calcGlobal = typeof globalThis !== 'undefined' ? globalThis : (typeof self !== 'undefined' ? self : this);
const CalculatorKitRef = (typeof require === 'function' && typeof module !== 'undefined')
  ? require('./calc-kit.js')
  : _calcGlobal.CalculatorKit;
const CalculatorDescriptorRef = (typeof require === 'function' && typeof module !== 'undefined')
  ? require('./calc-descriptor.js')
  : _calcGlobal.CalculatorDescriptor;

if (!CalculatorKitRef || !CalculatorDescriptorRef) {
  throw new Error('mx-ptu-calc requires calc-kit.js and calc-descriptor.js to load before calc.js');
}

const _individualEngine = CalculatorKitRef.createCalculatorEngine(CalculatorDescriptorRef);
const _params2026 = CalculatorDescriptorRef.params.mx2026;
const _params2025 = CalculatorDescriptorRef.params.mx2025;

// (A) Class Region-Locked Law Metadata (derived directly from descriptor / LAW-SPEC.md)
const LAW_META = Object.freeze({
  region: CalculatorDescriptorRef.LAW_META.region,
  taxYear: String(CalculatorDescriptorRef.LAW_META.taxYear),
  effectiveFrom: CalculatorDescriptorRef.LAW_META.effectiveFrom,
  reviewDue: CalculatorDescriptorRef.LAW_META.reviewDue,
  authority: CalculatorDescriptorRef.LAW_META.authority,
  officialUrl: CalculatorDescriptorRef.LAW_META.officialUrl,
  timeZone: CalculatorDescriptorRef.LAW_META.timeZone
});

// Official INEGI Daily UMA values in integer centavos (1 MXN = 100 centavos)
const UMA_RATES = Object.freeze({
  '2026': Object.freeze({
    year: '2026',
    dailyCents: Number(_params2026.umaRates['2026'].dailyCents),
    effectiveFrom: '2026-02-01'
  }),
  '2025': Object.freeze({
    year: '2025',
    dailyCents: Number(_params2025.umaRates['2025'].dailyCents),
    effectiveFrom: '2025-02-01'
  })
});

const PTU_PROFIT_RATE_PCT = Number(_params2026.profitRatePct);
const EXEMPT_UMA_DAYS = Number(_params2026.exemptUmaDays);

function toUtcDayStamp(dateInput) {
  if (typeof dateInput === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(dateInput)) {
    const [y, m, d] = dateInput.split('-').map(Number);
    return Date.UTC(y, m - 1, d);
  }
  const dt = dateInput instanceof Date ? dateInput : new Date(dateInput ?? Date.now());
  if (Number.isNaN(dt.getTime())) return NaN;
  return Date.UTC(dt.getUTCFullYear(), dt.getUTCMonth(), dt.getUTCDate());
}

function checkLawReviewDue(now = new Date()) {
  const refDate = now instanceof Date ? now : new Date(now);
  const dueInfo = CalculatorKitRef.checkLawReviewDue(LAW_META, Number.isNaN(refDate.getTime()) ? new Date() : refDate);
  const todayUtc = toUtcDayStamp(now);
  const dueUtc = toUtcDayStamp(LAW_META.reviewDue);
  const isUtcDue = Number.isFinite(todayUtc) && Number.isFinite(dueUtc) && todayUtc >= dueUtc;
  const isLocalDue = Boolean(dueInfo.localDate && dueInfo.localDate >= LAW_META.reviewDue);
  return {
    overdue: Boolean(dueInfo.due || isLocalDue || isUtcDue),
    reviewDue: LAW_META.reviewDue,
    taxYear: LAW_META.taxYear
  };
}

function toSafeInt(value, max = 1e14) {
  const n = Number(value);
  if (!Number.isFinite(n) || n <= 0) return 0;
  return Math.min(Math.round(n), max);
}

function centsToDecimalStr(cents) {
  const safe = BigInt(toSafeInt(cents, 1e14));
  return CalculatorKitRef.formatMinorToDecimalString(safe, 2, '.');
}

function parseMxnToCents(raw) {
  if (typeof raw === 'number') {
    return Number.isFinite(raw) && raw > 0 ? Math.min(Math.round(raw * 100), 1e14) : 0;
  }
  const cleaned = String(raw ?? '').replace(/[^0-9.]/g, '');
  if (!cleaned) return 0;
  const parts = cleaned.split('.');
  const normalized = parts.length > 1 ? parts[0] + '.' + parts.slice(1).join('') : parts[0];
  const n = Number(normalized);
  if (!Number.isFinite(n) || n <= 0) return 0;
  return Math.min(Math.round(n * 100), 1e14);
}

function formatMxn(cents, locale = 'es-MX') {
  const val = (Number(cents) || 0) / 100;
  try {
    return new Intl.NumberFormat(locale === 'en' ? 'en-US' : 'es-MX', {
      style: 'currency',
      currency: 'MXN',
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    }).format(val);
  } catch {
    return '$' + val.toFixed(2);
  }
}

// BigInt proportional division via calculator-kit divRoundBigInt (HALF_UP)
function mulDivRoundBigInt(poolCents, weight, totalWeight) {
  const pool = BigInt(Math.max(0, Math.round(Number(poolCents) || 0)));
  const w = BigInt(Math.max(0, Math.round(Number(weight) || 0)));
  const total = BigInt(Math.max(0, Math.round(Number(totalWeight) || 0)));
  if (pool === 0n || w === 0n || total === 0n) return 0;
  return Number(CalculatorKitRef.divRoundBigInt(pool * w, total, 'HALF_UP'));
}

// Hamilton (largest-remainder) allocation in BigInt centavos: guarantees sum(shares) === poolCents
// Preserves legacy tie-breaking (highest weight first, then original index ascending).
function allocateProportionalBigInt(poolCents, weights) {
  const pool = BigInt(Math.max(0, Math.round(Number(poolCents) || 0)));
  const bigWeights = weights.map(w => BigInt(Math.max(0, Math.round(Number(w) || 0))));
  const total = bigWeights.reduce((acc, w) => acc + w, 0n);
  if (pool === 0n || total === 0n || bigWeights.length === 0) {
    return bigWeights.map(() => 0);
  }
  const items = bigWeights.map((w, idx) => {
    const prod = pool * w;
    return {
      idx,
      floor: prod / total,
      rem: prod % total,
      weight: w
    };
  });
  const allocated = items.reduce((acc, it) => acc + it.floor, 0n);
  const leftover = Number(pool - allocated);
  if (leftover > 0) {
    const ranked = [...items].sort((a, b) => {
      if (b.rem !== a.rem) return b.rem > a.rem ? 1 : -1;
      if (b.weight !== a.weight) return b.weight > a.weight ? 1 : -1;
      return a.idx - b.idx;
    });
    for (let i = 0; i < leftover && i < ranked.length; i++) {
      ranked[i].floor += 1n;
    }
  }
  return items.map(it => Number(it.floor));
}

function resolveUmaCents(umaYear = '2026', customUmaCents = 0) {
  if (umaYear === 'custom') {
    const custom = toSafeInt(customUmaCents, 1e8);
    return custom > 0 ? custom : UMA_RATES['2026'].dailyCents;
  }
  return (UMA_RATES[umaYear] || UMA_RATES['2026']).dailyCents;
}

function resolvePtuPoolCents(poolMode, amountCents) {
  const clean = toSafeInt(amountCents, 1e14);
  if (poolMode === 'profit') {
    return Number(CalculatorKitRef.divRoundBigInt(BigInt(clean) * BigInt(PTU_PROFIT_RATE_PCT), 100n, 'HALF_UP'));
  }
  return clean;
}

function evaluateIndividualRaw(rawInputs, options) {
  return _individualEngine.evaluate(rawInputs, options);
}

function calculateIndividualPtu(input = {}) {
  const poolMode = input.poolMode === 'profit' ? 'profit' : 'ptu';
  const rawEmpDays = input.empDays;
  const empDaysStr = (rawEmpDays === undefined || rawEmpDays === null || rawEmpDays === '')
    ? '0'
    : String(rawEmpDays).trim();

  const companyTotalDaysInt = toSafeInt(input.companyTotalDays, 1e9);
  const umaYearVal = (input.umaYear === '2025' || input.umaYear === '2026' || input.umaYear === 'custom' || input.umaYear === 'auto')
    ? input.umaYear
    : (input.evaluationDate ? 'auto' : '2026');

  const rawPayload = {
    poolMode,
    poolInput: centsToDecimalStr(input.poolInputCents),
    companyTotalDays: String(companyTotalDaysInt),
    companyTotalWages: centsToDecimalStr(input.companyTotalWagesCents),
    umaYear: umaYearVal,
    customUma: centsToDecimalStr(toSafeInt(input.customUmaCents, 1e8)),
    empDays: empDaysStr,
    empWages: centsToDecimalStr(toSafeInt(input.empWagesCents, 1e13)),
    empMonthlySalary: centsToDecimalStr(toSafeInt(input.empMonthlySalaryCents, 1e12)),
    threeYearAvg: centsToDecimalStr(toSafeInt(input.threeYearAvgCents, 1e12)),
    trustCapEnabled: Boolean(input.trustCapEnabled),
    highestBaseAnnualWage: centsToDecimalStr(toSafeInt(input.highestBaseAnnualWageCents, 1e13)),
    oneMonthCapEnabled: Boolean(input.oneMonthCapEnabled)
  };

  const evalOpts = input.evaluationDate ? { evaluationDate: input.evaluationDate } : {};
  const evalRes = _individualEngine.evaluate(rawPayload, evalOpts);
  if (!evalRes.actionsAllowed || !evalRes.snapshot) {
    return {
      valid: false,
      status: evalRes.status,
      errorField: evalRes.errorField,
      reason: evalRes.reason
    };
  }

  const out = evalRes.snapshot.outputs;
  const empDaysNum = Number(empDaysStr);
  const effectiveCompanyDaysNum = Number(out.effectiveCompanyDays);
  const effectiveCompanyWagesNum = Number(out.effectiveCompanyWagesCents);
  const empEffectiveWageNum = Number(out.empEffectiveWageCents);

  const daysFactorPct = effectiveCompanyDaysNum > 0 && companyTotalDaysInt > 0
    ? (empDaysNum / effectiveCompanyDaysNum) * 100
    : 0;
  const wagesFactorPct = effectiveCompanyWagesNum > 0 && toSafeInt(input.companyTotalWagesCents, 1e14) > 0
    ? (empEffectiveWageNum / effectiveCompanyWagesNum) * 100
    : 0;

  return {
    valid: true,
    ruleSetId: evalRes.ruleSetId,
    evaluationDate: evalRes.evaluationDate,
    ptuPoolCents: Number(out.ptuPoolCents),
    halfDaysPoolCents: Number(out.halfDaysPoolCents),
    halfWagesPoolCents: Number(out.halfWagesPoolCents),
    daysShareCents: Number(out.daysShareCents),
    wagesShareCents: Number(out.wagesShareCents),
    uncappedPtuCents: Number(out.uncappedPtuCents),
    threeMonthsSalaryCents: Number(out.threeMonthsSalaryCents),
    threeYearAvgCents: toSafeInt(input.threeYearAvgCents, 1e12),
    statutoryCapCents: Number(out.statutoryCapCents),
    hasCapBasis: Boolean(out.hasCapBasis),
    capApplied: Boolean(out.capApplied),
    capBasis: String(out.capBasis),
    finalPtuCents: Number(out.finalPtuCents),
    capSavedCents: Number(out.capSavedCents),
    umaDailyCents: Number(out.umaDailyCents),
    exemptLimitCents: Number(out.exemptLimitCents),
    exemptPtuCents: Number(out.exemptPtuCents),
    taxablePtuCents: Number(out.taxablePtuCents),
    empEffectiveWageCents: empEffectiveWageNum,
    trustWageCapped: Boolean(out.trustWageCapped),
    trustMaxWageCents: Number(out.trustMaxWageCents),
    daysMismatch: Boolean(out.daysMismatch),
    wagesMismatch: Boolean(out.wagesMismatch),
    daysFactorPct,
    wagesFactorPct
  };
}

function calculateRosterPtu(input) {
  const poolMode = input.poolMode === 'profit' ? 'profit' : 'ptu';
  const rawPoolInputCents = toSafeInt(input.poolInputCents, 1e14);
  const ptuPoolCents = resolvePtuPoolCents(poolMode, rawPoolInputCents);
  const halfDaysPoolCents = Math.floor(ptuPoolCents / 2);
  const halfWagesPoolCents = ptuPoolCents - halfDaysPoolCents;

  const trustCapEnabled = Boolean(input.trustCapEnabled);
  const oneMonthCapEnabled = Boolean(input.oneMonthCapEnabled);
  const umaDailyCents = resolveUmaCents(input.umaYear, input.customUmaCents);
  const exemptLimitCents = umaDailyCents * EXEMPT_UMA_DAYS;

  const employees = Array.isArray(input.employees) ? input.employees : [];
  const normalized = employees.map((emp, idx) => {
    const days = toSafeInt(emp.days, 366);
    const annualWageCents = toSafeInt(emp.annualWageCents, 1e13);
    const monthlySalaryCents = toSafeInt(emp.monthlySalaryCents, 1e12);
    const threeYearAvgCents = toSafeInt(emp.threeYearAvgCents, 1e12);
    const isTrust = Boolean(emp.isTrust);
    return {
      id: emp.id || `emp_${idx + 1}`,
      name: String(emp.name || '').trim() || `#${idx + 1}`,
      days,
      annualWageCents,
      monthlySalaryCents,
      threeYearAvgCents,
      isTrust
    };
  });

  const nonTrustWages = normalized.filter(e => !e.isTrust).map(e => e.annualWageCents);
  const highestBaseAnnualWageCents = nonTrustWages.length > 0 ? Math.max(...nonTrustWages) : 0;
  const trustMaxWageCents = trustCapEnabled && highestBaseAnnualWageCents > 0
    ? Number(CalculatorKitRef.divRoundBigInt(BigInt(highestBaseAnnualWageCents) * 120n, 100n, 'HALF_UP'))
    : 0;

  const effectiveWages = normalized.map(e => {
    if (e.isTrust && trustMaxWageCents > 0) {
      return Math.min(e.annualWageCents, trustMaxWageCents);
    }
    return e.annualWageCents;
  });

  const totalDays = normalized.reduce((s, e) => s + e.days, 0);
  const totalEffectiveWagesCents = effectiveWages.reduce((s, w) => s + w, 0);

  const daysShares = allocateProportionalBigInt(halfDaysPoolCents, normalized.map(e => e.days));
  const wagesShares = allocateProportionalBigInt(halfWagesPoolCents, effectiveWages);

  const rows = normalized.map((emp, i) => {
    const daysShareCents = daysShares[i] || 0;
    const wagesShareCents = wagesShares[i] || 0;
    const uncappedCents = daysShareCents + wagesShareCents;
    const threeMonthsCents = emp.monthlySalaryCents * 3;
    const capLimitCents = oneMonthCapEnabled
      ? emp.monthlySalaryCents
      : Math.max(threeMonthsCents, emp.threeYearAvgCents);
    const hasCapBasis = capLimitCents > 0;
    const capApplied = hasCapBasis && uncappedCents > capLimitCents;
    const finalCents = capApplied ? capLimitCents : uncappedCents;
    const capSavedCents = capApplied ? uncappedCents - finalCents : 0;
    const exemptCents = Math.min(finalCents, exemptLimitCents);
    const taxableCents = finalCents - exemptCents;
    return {
      ...emp,
      effectiveWageCents: effectiveWages[i],
      trustWageCapped: emp.isTrust && trustMaxWageCents > 0 && emp.annualWageCents > trustMaxWageCents,
      daysShareCents,
      wagesShareCents,
      uncappedCents,
      capLimitCents,
      hasCapBasis,
      capApplied,
      finalCents,
      capSavedCents,
      exemptCents,
      taxableCents
    };
  });

  const totalUncappedCents = rows.reduce((s, r) => s + r.uncappedCents, 0);
  const totalFinalCents = rows.reduce((s, r) => s + r.finalCents, 0);
  const totalCapSavedCents = rows.reduce((s, r) => s + r.capSavedCents, 0);
  const totalExemptCents = rows.reduce((s, r) => s + r.exemptCents, 0);
  const totalTaxableCents = rows.reduce((s, r) => s + r.taxableCents, 0);

  return {
    ptuPoolCents,
    halfDaysPoolCents,
    halfWagesPoolCents,
    totalDays,
    totalEffectiveWagesCents,
    trustMaxWageCents,
    umaDailyCents,
    exemptLimitCents,
    rows,
    totalUncappedCents,
    totalFinalCents,
    totalCapSavedCents,
    totalExemptCents,
    totalTaxableCents
  };
}

// R190: Spreadsheet formula-injection guard delegated to calculator-kit
function escapeCsvCell(raw) {
  return CalculatorKitRef.formatCsvCell(raw);
}

function buildRosterCsv(rosterResult, labels) {
  const rows = [
    [
      labels.name || 'Employee',
      labels.days || 'Days',
      labels.wage || 'Computable Wage (MXN)',
      labels.daysShare || '50% Days PTU',
      labels.wagesShare || '50% Wages PTU',
      labels.uncapped || 'Uncapped PTU',
      labels.cap || '2021 Cap',
      labels.final || 'Final PTU',
      labels.exempt || '15 UMA Exempt',
      labels.taxable || 'Taxable Excess'
    ].map(v => ({ kind: 'text', value: v }))
  ];

  for (const r of rosterResult.rows) {
    rows.push([
      { kind: 'text', value: r.name },
      { kind: 'validated-number', minor: BigInt(r.days), digits: 0 },
      { kind: 'validated-number', minor: BigInt(r.effectiveWageCents), digits: 2 },
      { kind: 'validated-number', minor: BigInt(r.daysShareCents), digits: 2 },
      { kind: 'validated-number', minor: BigInt(r.wagesShareCents), digits: 2 },
      { kind: 'validated-number', minor: BigInt(r.uncappedCents), digits: 2 },
      r.hasCapBasis ? { kind: 'validated-number', minor: BigInt(r.capLimitCents), digits: 2 } : { kind: 'text', value: '' },
      { kind: 'validated-number', minor: BigInt(r.finalCents), digits: 2 },
      { kind: 'validated-number', minor: BigInt(r.exemptCents), digits: 2 },
      { kind: 'validated-number', minor: BigInt(r.taxableCents), digits: 2 }
    ]);
  }
  return CalculatorKitRef.serializeCsvWithBom(rows);
}

if (typeof module !== 'undefined') {
  module.exports = {
    LAW_META,
    UMA_RATES,
    PTU_PROFIT_RATE_PCT,
    EXEMPT_UMA_DAYS,
    checkLawReviewDue,
    parseMxnToCents,
    formatMxn,
    mulDivRoundBigInt,
    allocateProportionalBigInt,
    evaluateIndividualRaw,
    calculateIndividualPtu,
    calculateRosterPtu,
    escapeCsvCell,
    buildRosterCsv
  };
}
