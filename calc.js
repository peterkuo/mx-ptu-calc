'use strict';

// (A) Class Region-Locked Law Metadata (R130 / R196)
const LAW_META = Object.freeze({
  region: 'MX',
  taxYear: '2025-2026',
  effectiveFrom: '2026-02-01',
  reviewDue: '2027-02-01',
  authority: 'STPS · SAT · INEGI (LFT Art. 117–131 & LISR Art. 93 XIV)',
  officialUrl: 'https://www.gob.mx/stps'
});

// Official INEGI Daily UMA values in integer centavos (1 MXN = 100 centavos)
const UMA_RATES = Object.freeze({
  '2026': Object.freeze({ year: '2026', dailyCents: 11731, effectiveFrom: '2026-02-01' }),
  '2025': Object.freeze({ year: '2025', dailyCents: 11314, effectiveFrom: '2025-02-01' })
});

const PTU_PROFIT_RATE_PCT = 10;
const EXEMPT_UMA_DAYS = 15;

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
  const todayUtc = toUtcDayStamp(now);
  const dueUtc = toUtcDayStamp(LAW_META.reviewDue);
  if (!Number.isFinite(todayUtc) || !Number.isFinite(dueUtc)) {
    return { overdue: false, reviewDue: LAW_META.reviewDue, taxYear: LAW_META.taxYear };
  }
  return {
    overdue: todayUtc >= dueUtc,
    reviewDue: LAW_META.reviewDue,
    taxYear: LAW_META.taxYear
  };
}

function toSafeInt(value, max = 1e13) {
  const n = Number(value);
  if (!Number.isFinite(n) || n <= 0) return 0;
  return Math.min(Math.round(n), max);
}

function parseMxnToCents(raw) {
  if (typeof raw === 'number') {
    return Number.isFinite(raw) && raw > 0 ? Math.round(raw * 100) : 0;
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

// BigInt proportional division with half-up rounding to prevent MAX_SAFE_INTEGER overflow on MXN centavos
function mulDivRoundBigInt(poolCents, weight, totalWeight) {
  const pool = BigInt(Math.max(0, Math.round(poolCents)));
  const w = BigInt(Math.max(0, Math.round(weight)));
  const total = BigInt(Math.max(0, Math.round(totalWeight)));
  if (pool === 0n || w === 0n || total === 0n) return 0;
  const num = pool * w;
  return Number((num * 2n + total) / (2n * total));
}

// Hamilton (largest-remainder) allocation in BigInt centavos: guarantees sum(shares) === poolCents
function allocateProportionalBigInt(poolCents, weights) {
  const pool = BigInt(Math.max(0, Math.round(poolCents)));
  const bigWeights = weights.map(w => BigInt(Math.max(0, Math.round(w))));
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
  let allocated = items.reduce((acc, it) => acc + it.floor, 0n);
  let leftover = Number(pool - allocated);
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
    return Math.round(clean * PTU_PROFIT_RATE_PCT / 100);
  }
  return clean;
}

function calculateIndividualPtu(input) {
  const poolMode = input.poolMode === 'profit' ? 'profit' : 'ptu';
  const rawPoolInputCents = toSafeInt(input.poolInputCents, 1e14);
  const ptuPoolCents = resolvePtuPoolCents(poolMode, rawPoolInputCents);
  const halfDaysPoolCents = Math.floor(ptuPoolCents / 2);
  const halfWagesPoolCents = ptuPoolCents - halfDaysPoolCents;

  const companyTotalDays = toSafeInt(input.companyTotalDays, 1e9);
  const companyTotalWagesCents = toSafeInt(input.companyTotalWagesCents, 1e14);
  const empDays = toSafeInt(input.empDays, 366);
  const empRawWagesCents = toSafeInt(input.empWagesCents, 1e13);

  const trustCapEnabled = Boolean(input.trustCapEnabled);
  const highestBaseAnnualWageCents = toSafeInt(input.highestBaseAnnualWageCents, 1e13);
  const trustMaxWageCents = trustCapEnabled && highestBaseAnnualWageCents > 0
    ? Math.round(highestBaseAnnualWageCents * 120 / 100)
    : 0;
  const empEffectiveWageCents = trustMaxWageCents > 0
    ? Math.min(empRawWagesCents, trustMaxWageCents)
    : empRawWagesCents;
  const trustWageCapped = trustMaxWageCents > 0 && empRawWagesCents > trustMaxWageCents;

  const daysMismatch = companyTotalDays > 0 && empDays > companyTotalDays;
  const wagesMismatch = companyTotalWagesCents > 0 && empEffectiveWageCents > companyTotalWagesCents;

  const effectiveCompanyDays = Math.max(companyTotalDays, empDays);
  const effectiveCompanyWagesCents = Math.max(companyTotalWagesCents, empEffectiveWageCents);

  const daysShareCents = effectiveCompanyDays > 0 && companyTotalDays > 0
    ? mulDivRoundBigInt(halfDaysPoolCents, empDays, effectiveCompanyDays)
    : 0;
  const wagesShareCents = effectiveCompanyWagesCents > 0 && companyTotalWagesCents > 0
    ? mulDivRoundBigInt(halfWagesPoolCents, empEffectiveWageCents, effectiveCompanyWagesCents)
    : 0;

  const uncappedPtuCents = daysShareCents + wagesShareCents;

  const empMonthlySalaryCents = toSafeInt(input.empMonthlySalaryCents, 1e12);
  const threeYearAvgCents = toSafeInt(input.threeYearAvgCents, 1e12);
  const oneMonthCapEnabled = Boolean(input.oneMonthCapEnabled);

  const threeMonthsSalaryCents = empMonthlySalaryCents * 3;
  const statutoryCapCents = oneMonthCapEnabled
    ? empMonthlySalaryCents
    : Math.max(threeMonthsSalaryCents, threeYearAvgCents);

  const hasCapBasis = statutoryCapCents > 0;
  const capApplied = hasCapBasis && uncappedPtuCents > statutoryCapCents;
  const finalPtuCents = capApplied ? statutoryCapCents : uncappedPtuCents;
  const capSavedCents = capApplied ? uncappedPtuCents - finalPtuCents : 0;
  const capBasis = oneMonthCapEnabled
    ? 'oneMonth'
    : (threeYearAvgCents > threeMonthsSalaryCents ? 'threeYearAvg' : 'threeMonths');

  const umaDailyCents = resolveUmaCents(input.umaYear, input.customUmaCents);
  const exemptLimitCents = umaDailyCents * EXEMPT_UMA_DAYS;
  const exemptPtuCents = Math.min(finalPtuCents, exemptLimitCents);
  const taxablePtuCents = finalPtuCents - exemptPtuCents;

  const daysFactorPct = effectiveCompanyDays > 0 && companyTotalDays > 0
    ? (empDays / effectiveCompanyDays) * 100
    : 0;
  const wagesFactorPct = effectiveCompanyWagesCents > 0 && companyTotalWagesCents > 0
    ? (empEffectiveWageCents / effectiveCompanyWagesCents) * 100
    : 0;

  return {
    ptuPoolCents,
    halfDaysPoolCents,
    halfWagesPoolCents,
    daysShareCents,
    wagesShareCents,
    uncappedPtuCents,
    threeMonthsSalaryCents,
    threeYearAvgCents,
    statutoryCapCents,
    hasCapBasis,
    capApplied,
    capBasis,
    finalPtuCents,
    capSavedCents,
    umaDailyCents,
    exemptLimitCents,
    exemptPtuCents,
    taxablePtuCents,
    empEffectiveWageCents,
    trustWageCapped,
    trustMaxWageCents,
    daysMismatch,
    wagesMismatch,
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
    ? Math.round(highestBaseAnnualWageCents * 120 / 100)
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

// R190: Spreadsheet formula-injection guard for CSV cells
function escapeCsvCell(raw) {
  let str = String(raw ?? '');
  if (/^[=+\-@\t\r]/.test(str)) {
    str = "'" + str;
  }
  if (/[",\r\n]/.test(str)) {
    return '"' + str.replaceAll('"', '""') + '"';
  }
  return str;
}

function buildRosterCsv(rosterResult, labels) {
  const header = [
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
  ].map(escapeCsvCell).join(',');

  const lines = [header];
  for (const r of rosterResult.rows) {
    lines.push([
      r.name,
      r.days,
      (r.effectiveWageCents / 100).toFixed(2),
      (r.daysShareCents / 100).toFixed(2),
      (r.wagesShareCents / 100).toFixed(2),
      (r.uncappedCents / 100).toFixed(2),
      r.hasCapBasis ? (r.capLimitCents / 100).toFixed(2) : '',
      (r.finalCents / 100).toFixed(2),
      (r.exemptCents / 100).toFixed(2),
      (r.taxableCents / 100).toFixed(2)
    ].map(escapeCsvCell).join(','));
  }
  return '\uFEFF' + lines.join('\r\n');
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
    calculateIndividualPtu,
    calculateRosterPtu,
    escapeCsvCell,
    buildRosterCsv
  };
}
