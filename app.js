'use strict';

const el = id => document.getElementById(id);
const STORAGE_LANG_KEY = 'mx-ptu-calc.language';
const STORAGE_STATE_KEY = 'mx-ptu-calc.state.v1';

const language = el('language');
const dialog = document.querySelector('dialog');
const toast = el('toast');
const toastText = el('toastText');
const undoBtn = el('undoBtn');

let toastTimer = 0;
let undoHandler = null;

function showToast(message, options = {}) {
  if (!toast || !toastText) return;
  clearTimeout(toastTimer);
  const { durationMs = 2000, onUndo = null } = options;
  toastText.textContent = String(message ?? '');
  undoHandler = typeof onUndo === 'function' ? onUndo : null;
  if (undoBtn) {
    undoBtn.hidden = !undoHandler;
    toast.classList.toggle('has-action', Boolean(undoHandler));
  }
  if (typeof toast.showPopover === 'function') {
    try { if (toast.matches(':popover-open')) toast.hidePopover(); } catch {}
    try { toast.showPopover(); } catch {}
  }
  toast.classList.add('show');
  toastTimer = setTimeout(() => {
    toast.classList.remove('show');
    undoHandler = null;
    if (undoBtn) undoBtn.hidden = true;
    toast.classList.remove('has-action');
    if (typeof toast.hidePopover === 'function') {
      try { if (toast.matches(':popover-open')) toast.hidePopover(); } catch {}
    }
  }, durationMs);
}

if (undoBtn) {
  undoBtn.onclick = () => {
    const fn = undoHandler;
    undoHandler = null;
    clearTimeout(toastTimer);
    toast.classList.remove('show', 'has-action');
    undoBtn.hidden = true;
    if (typeof toast.hidePopover === 'function') {
      try { if (toast.matches(':popover-open')) toast.hidePopover(); } catch {}
    }
    if (fn) fn();
  };
}

function createSampleState() {
  return {
    mode: 'individual',
    mobileTab: 'inputs',
    poolMode: 'ptu',
    poolInputCents: 180000000, // $1,800,000.00 MXN distributable PTU (10% of $18M)
    companyTotalDays: 14600,   // ~40 full-time employees * 365 days
    companyTotalWagesCents: 1200000000, // $12,000,000.00 MXN total annual base wages
    umaYear: '2026',
    ind: {
      days: 365,
      annualWageCents: 36000000,      // $360,000 MXN/yr ($30,000/mo)
      monthlySalaryCents: 3000000,    // $30,000 MXN/mo -> 3 mo cap = $90,000
      threeYearAvgCents: 4200000,     // $42,000 MXN 3-yr avg
      trustCapEnabled: false,
      highestBaseAnnualWageCents: 28000000,
      oneMonthCapEnabled: false
    },
    roster: {
      trustCapEnabled: false,
      oneMonthCapEnabled: false,
      employees: [
        { id: 'e1', name: 'Sofía Hernández', days: 365, annualWageCents: 21600000, monthlySalaryCents: 1800000, threeYearAvgCents: 2400000, isTrust: false },
        { id: 'e2', name: 'Carlos Mendoza', days: 365, annualWageCents: 30000000, monthlySalaryCents: 2500000, threeYearAvgCents: 3800000, isTrust: false },
        { id: 'e3', name: 'Valeria Ruiz', days: 290, annualWageCents: 18000000, monthlySalaryCents: 1862000, threeYearAvgCents: 1950000, isTrust: false },
        { id: 'e4', name: 'Mateo López', days: 365, annualWageCents: 54000000, monthlySalaryCents: 4500000, threeYearAvgCents: 6500000, isTrust: true }
      ]
    }
  };
}

function createEmptyState() {
  return {
    mode: 'individual',
    mobileTab: 'inputs',
    poolMode: 'ptu',
    poolInputCents: 0,
    companyTotalDays: 0,
    companyTotalWagesCents: 0,
    umaYear: '2026',
    ind: {
      days: 0,
      annualWageCents: 0,
      monthlySalaryCents: 0,
      threeYearAvgCents: 0,
      trustCapEnabled: false,
      highestBaseAnnualWageCents: 0,
      oneMonthCapEnabled: false
    },
    roster: {
      trustCapEnabled: false,
      oneMonthCapEnabled: false,
      employees: []
    }
  };
}

function cloneState(s) {
  return JSON.parse(JSON.stringify(s));
}

function sanitizeState(raw) {
  const base = createSampleState();
  if (!raw || typeof raw !== 'object') return base;
  const s = cloneState(base);
  if (raw.mode === 'roster') s.mode = 'roster';
  if (raw.mobileTab === 'result') s.mobileTab = 'result';
  if (raw.poolMode === 'profit') s.poolMode = 'profit';
  if (Number.isFinite(Number(raw.poolInputCents)) && Number(raw.poolInputCents) >= 0) {
    s.poolInputCents = Math.round(Number(raw.poolInputCents));
  }
  if (Number.isFinite(Number(raw.companyTotalDays)) && Number(raw.companyTotalDays) >= 0) {
    s.companyTotalDays = Math.round(Number(raw.companyTotalDays));
  }
  if (Number.isFinite(Number(raw.companyTotalWagesCents)) && Number(raw.companyTotalWagesCents) >= 0) {
    s.companyTotalWagesCents = Math.round(Number(raw.companyTotalWagesCents));
  }
  if (raw.umaYear === '2025' || raw.umaYear === '2026') s.umaYear = raw.umaYear;
  if (raw.ind && typeof raw.ind === 'object') {
    const r = raw.ind;
    if (Number.isFinite(Number(r.days)) && Number(r.days) >= 0) s.ind.days = Math.min(366, Math.round(Number(r.days)));
    if (Number.isFinite(Number(r.annualWageCents)) && Number(r.annualWageCents) >= 0) s.ind.annualWageCents = Math.round(Number(r.annualWageCents));
    if (Number.isFinite(Number(r.monthlySalaryCents)) && Number(r.monthlySalaryCents) >= 0) s.ind.monthlySalaryCents = Math.round(Number(r.monthlySalaryCents));
    if (Number.isFinite(Number(r.threeYearAvgCents)) && Number(r.threeYearAvgCents) >= 0) s.ind.threeYearAvgCents = Math.round(Number(r.threeYearAvgCents));
    s.ind.trustCapEnabled = Boolean(r.trustCapEnabled);
    if (Number.isFinite(Number(r.highestBaseAnnualWageCents)) && Number(r.highestBaseAnnualWageCents) >= 0) {
      s.ind.highestBaseAnnualWageCents = Math.round(Number(r.highestBaseAnnualWageCents));
    }
    s.ind.oneMonthCapEnabled = Boolean(r.oneMonthCapEnabled);
  }
  if (raw.roster && typeof raw.roster === 'object') {
    s.roster.trustCapEnabled = Boolean(raw.roster.trustCapEnabled);
    s.roster.oneMonthCapEnabled = Boolean(raw.roster.oneMonthCapEnabled);
    if (Array.isArray(raw.roster.employees)) {
      s.roster.employees = raw.roster.employees
        .filter(e => e && typeof e === 'object')
        .slice(0, 200)
        .map((e, i) => ({
          id: String(e.id || `emp_${i + 1}`),
          name: String(e.name || '').trim() || `#${i + 1}`,
          days: Math.min(366, Math.max(0, Math.round(Number(e.days) || 0))),
          annualWageCents: Math.max(0, Math.round(Number(e.annualWageCents) || 0)),
          monthlySalaryCents: Math.max(0, Math.round(Number(e.monthlySalaryCents) || 0)),
          threeYearAvgCents: Math.max(0, Math.round(Number(e.threeYearAvgCents) || 0)),
          isTrust: Boolean(e.isTrust)
        }));
    }
  }
  return s;
}

let state = createSampleState();
try {
  const saved = localStorage.getItem(STORAGE_STATE_KEY);
  if (saved) state = sanitizeState(JSON.parse(saved));
} catch {
  state = createSampleState();
}

function saveState() {
  try {
    localStorage.setItem(STORAGE_STATE_KEY, JSON.stringify(state));
  } catch {}
}

let choice = matchLanguage(new URLSearchParams(location.search).get('lang'));
try { choice ||= matchLanguage(localStorage.getItem(STORAGE_LANG_KEY)); } catch {}
el('version').textContent = RELEASE;
language.add(new Option('', 'auto'));
for (const [code, text] of Object.entries(messages)) language.add(new Option(text.name, code));

function currentLang() {
  return choice || detectLanguage(navigator.languages, navigator.language);
}

function fmt(cents) {
  return formatMxn(cents, currentLang());
}

function fmtShort(cents) {
  return formatMxn(cents, 'es-MX');
}

function fillTemplate(tpl, vars) {
  let out = String(tpl || '');
  for (const [k, v] of Object.entries(vars)) {
    out = out.replaceAll('{' + k + '}', String(v ?? ''));
  }
  return out;
}

function syncInputsFromState() {
  el('poolAmountInput').value = state.poolInputCents ? (state.poolInputCents / 100).toString() : '';
  el('companyDaysInput').value = state.companyTotalDays ? String(state.companyTotalDays) : '';
  el('companyWagesInput').value = state.companyTotalWagesCents ? (state.companyTotalWagesCents / 100).toString() : '';
  el('umaYearSelect').value = state.umaYear;

  el('empDaysInput').value = state.ind.days ? String(state.ind.days) : '';
  el('empWagesInput').value = state.ind.annualWageCents ? (state.ind.annualWageCents / 100).toString() : '';
  el('empMonthlyInput').value = state.ind.monthlySalaryCents ? (state.ind.monthlySalaryCents / 100).toString() : '';
  el('empAvgInput').value = state.ind.threeYearAvgCents ? (state.ind.threeYearAvgCents / 100).toString() : '';
  el('indTrustCheck').checked = state.ind.trustCapEnabled;
  el('indHighestBaseInput').value = state.ind.highestBaseAnnualWageCents ? (state.ind.highestBaseAnnualWageCents / 100).toString() : '';
  el('indHighestBaseWrap').hidden = !state.ind.trustCapEnabled;
  el('indOneMonthCheck').checked = state.ind.oneMonthCapEnabled;

  el('rosterTrustCheck').checked = state.roster.trustCapEnabled;
  el('rosterOneMonthCheck').checked = state.roster.oneMonthCapEnabled;
}

function renderRosterList(t) {
  const list = el('rosterList');
  const empty = el('rosterEmpty');
  const emps = state.roster.employees;
  list.textContent = '';
  empty.hidden = emps.length > 0;

  for (const emp of emps) {
    const row = document.createElement('div');
    row.className = 'roster-item';

    const main = document.createElement('div');
    main.className = 'roster-item-main';

    const nameEl = document.createElement('span');
    nameEl.className = 'roster-item-name';
    nameEl.textContent = emp.name + (emp.isTrust ? ` (${t.empTrustShort})` : '');

    const subEl = document.createElement('span');
    subEl.className = 'roster-item-sub';
    subEl.dir = 'ltr';
    subEl.textContent = `${emp.days} d · ${fmt(emp.annualWageCents)}/yr · 3mo: ${fmt(emp.monthlySalaryCents * 3)}`;

    main.append(nameEl, subEl);

    const delBtn = document.createElement('button');
    delBtn.type = 'button';
    delBtn.className = 'roster-del-btn';
    delBtn.setAttribute('aria-label', `${t.empRemove}: ${emp.name}`);
    delBtn.innerHTML = '<svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M18 6 6 18M6 6l12 12"/></svg>';
    delBtn.onclick = () => {
      const snapshot = cloneState(state);
      state.roster.employees = state.roster.employees.filter(x => x.id !== emp.id);
      saveState();
      render();
      showToast(`${t.empRemove}: ${emp.name}`, {
        durationMs: 4000,
        onUndo: () => {
          state = snapshot;
          saveState();
          syncInputsFromState();
          render();
        }
      });
    };

    row.append(main, delBtn);
    list.append(row);
  }
}

function getActiveCalculation() {
  if (state.mode === 'roster') {
    return {
      mode: 'roster',
      res: calculateRosterPtu({
        poolMode: state.poolMode,
        poolInputCents: state.poolInputCents,
        umaYear: state.umaYear,
        trustCapEnabled: state.roster.trustCapEnabled,
        oneMonthCapEnabled: state.roster.oneMonthCapEnabled,
        employees: state.roster.employees
      })
    };
  }
  return {
    mode: 'individual',
    res: calculateIndividualPtu({
      poolMode: state.poolMode,
      poolInputCents: state.poolInputCents,
      companyTotalDays: state.companyTotalDays,
      companyTotalWagesCents: state.companyTotalWagesCents,
      umaYear: state.umaYear,
      empDays: state.ind.days,
      empWagesCents: state.ind.annualWageCents,
      empMonthlySalaryCents: state.ind.monthlySalaryCents,
      threeYearAvgCents: state.ind.threeYearAvgCents,
      trustCapEnabled: state.ind.trustCapEnabled,
      highestBaseAnnualWageCents: state.ind.highestBaseAnnualWageCents,
      oneMonthCapEnabled: state.ind.oneMonthCapEnabled
    })
  };
}

function renderLawReviewBanner(t) {
  const banner = el('lawReviewBanner');
  const check = checkLawReviewDue(new Date());
  if (check.overdue) {
    banner.textContent = fillTemplate(t.lawReviewWarn, {
      taxYear: check.taxYear,
      reviewDue: check.reviewDue
    });
    banner.hidden = false;
  } else {
    banner.hidden = true;
  }
}

let empDaysDraftInvalid = false;
const pausedButtons = new Map();

function syncEmpDaysValidation(t) {
  const input = el('empDaysInput');
  const limitInput = el('companyDaysInput');
  const errEl = el('empDaysInputDraftError');
  const results = [el('mobStickyBar'), el('resultCol')].filter(Boolean);
  const actionButtons = [el('copySummaryBtn'), el('exportCsvBtn'), el('printBtn')].filter(Boolean);
  const invalid = state.mode === 'individual' && empDaysDraftInvalid;

  if (errEl) {
    if (invalid) {
      errEl.textContent = t.empDaysInvalid || '⚠ 0–366 · ≤ Total';
      errEl.hidden = false;
    } else {
      errEl.textContent = '';
      errEl.hidden = true;
    }
  }
  if (input) {
    if (invalid) {
      input.setAttribute('aria-invalid', 'true');
      input.setAttribute('aria-errormessage', 'empDaysInputDraftError');
    } else {
      input.removeAttribute('aria-invalid');
      input.removeAttribute('aria-errormessage');
    }
  }
  for (const node of results) {
    node.classList.toggle('pending-input', invalid);
  }
  for (const button of actionButtons) {
    if (invalid) {
      if (!pausedButtons.has(button)) pausedButtons.set(button, button.disabled);
      button.disabled = true;
    } else if (pausedButtons.has(button)) {
      button.disabled = pausedButtons.get(button);
      pausedButtons.delete(button);
    }
  }
  void limitInput;
  return invalid;
}

function checkEmpDaysDraft(rawValue, companyRawValue) {
  const raw = String(rawValue ?? '').trim();
  if (raw === '') return false;
  const n = Number(raw);
  if (!Number.isInteger(n) || n < 0 || n > 366) return false;
  const limitNum = Number(String(companyRawValue ?? '').trim());
  if (String(companyRawValue ?? '').trim() !== '' && Number.isFinite(limitNum) && n > limitNum) {
    return false;
  }
  return true;
}

function render() {
  const code = currentLang();
  const t = messages[code];

  renderLawReviewBanner(t);

  // Mobile tab & mode state
  const workspace = el('workspace');
  workspace.dataset.mobileTab = state.mobileTab;
  el('mobStickyBar').hidden = (state.mobileTab === 'result');
  el('mobTabInputs').classList.toggle('is-active', state.mobileTab === 'inputs');
  el('mobTabInputs').setAttribute('aria-selected', state.mobileTab === 'inputs' ? 'true' : 'false');
  el('mobTabResult').classList.toggle('is-active', state.mobileTab === 'result');
  el('mobTabResult').setAttribute('aria-selected', state.mobileTab === 'result' ? 'true' : 'false');

  const isRoster = state.mode === 'roster';
  el('modeIndividualBtn').classList.toggle('is-active', !isRoster);
  el('modeIndividualBtn').setAttribute('aria-selected', !isRoster ? 'true' : 'false');
  el('modeRosterBtn').classList.toggle('is-active', isRoster);
  el('modeRosterBtn').setAttribute('aria-selected', isRoster ? 'true' : 'false');

  el('poolModePtu').classList.toggle('is-active', state.poolMode === 'ptu');
  el('poolModePtu').setAttribute('aria-pressed', state.poolMode === 'ptu' ? 'true' : 'false');
  el('poolModeProfit').classList.toggle('is-active', state.poolMode === 'profit');
  el('poolModeProfit').setAttribute('aria-pressed', state.poolMode === 'profit' ? 'true' : 'false');
  el('poolAmountLabel').textContent = state.poolMode === 'profit' ? t.poolAmountLabelProfit : t.poolAmountLabelPtu;

  el('companyTotalsWrap').hidden = isRoster;
  el('indCard').hidden = isRoster;
  el('rosterCard').hidden = !isRoster;
  el('indAuditWrap').hidden = isRoster;
  el('rosterTableWrap').hidden = !isRoster;
  el('exportCsvBtn').hidden = !isRoster;
  el('indHighestBaseWrap').hidden = !state.ind.trustCapEnabled;

  if (syncEmpDaysValidation(t)) {
    return;
  }

  const { res } = getActiveCalculation();
  if (!isRoster && res.valid === false) {
    empDaysDraftInvalid = true;
    syncEmpDaysValidation(t);
    return;
  }

  el('poolComputedHint').textContent = fillTemplate(t.poolComputedHint, {
    ptu: fmt(res.ptuPoolCents),
    daysPool: fmt(res.halfDaysPoolCents),
    wagesPool: fmt(res.halfWagesPoolCents)
  });

  if (!isRoster) {
    el('heroLabel').textContent = t.heroLabelInd;
    el('heroOutput').textContent = fmt(res.finalPtuCents);
    el('mobStickyVal').textContent = fmt(res.finalPtuCents);

    const pill = el('statusPill');
    if (res.capApplied) {
      const basisMap = {
        threeMonths: t.capBasisThreeMonths,
        threeYearAvg: t.capBasisThreeYearAvg,
        oneMonth: t.capBasisOneMonth
      };
      pill.textContent = fillTemplate(t.pillCapped, { basis: basisMap[res.capBasis] });
      pill.classList.add('is-capped');
    } else if (!res.hasCapBasis) {
      pill.textContent = t.pillNoCapSet;
      pill.classList.remove('is-capped');
    } else {
      pill.textContent = t.pillUncapped;
      pill.classList.remove('is-capped');
    }

    if (res.daysMismatch || res.wagesMismatch) {
      el('mismatchWarn').hidden = false;
      el('mismatchWarn').textContent = t.mismatchWarn;
    } else {
      el('mismatchWarn').hidden = true;
      el('mismatchWarn').textContent = '';
    }

    el('trustCapNote').hidden = !res.trustWageCapped;
    if (res.trustWageCapped) {
      el('trustCapNote').textContent = fillTemplate(t.trustCapNote, { max: fmt(res.trustMaxWageCents) });
    }

    el('bdLabel1').textContent = t.bdDays50;
    el('bdVal1').textContent = fmt(res.daysShareCents);
    el('bdLabel2').textContent = t.bdWages50;
    el('bdVal2').textContent = fmt(res.wagesShareCents);
    el('bdLabel3').textContent = t.bdUncapped;
    el('bdVal3').textContent = fmt(res.uncappedPtuCents);
    el('bdLabel4').textContent = t.bdCap2021;
    el('bdVal4').textContent = res.hasCapBasis ? fmt(res.statutoryCapCents) : t.bdNotSet;
    el('bdLabel5').textContent = t.bdExempt;
    el('bdVal5').textContent = fmt(res.exemptPtuCents);
    el('bdLabel6').textContent = t.bdTaxable;
    el('bdVal6').textContent = fmt(res.taxablePtuCents);

    el('auditPoolVal').textContent = `${fmt(res.halfDaysPoolCents)} + ${fmt(res.halfWagesPoolCents)}`;
    el('auditDaysLabel').textContent = fillTemplate(t.stepDaysFormula, {
      empDays: state.ind.days,
      totalDays: Math.max(state.companyTotalDays, state.ind.days),
      pct: res.daysFactorPct.toFixed(2)
    });
    el('auditDaysVal').textContent = fmt(res.daysShareCents);
    el('auditWagesLabel').textContent = fillTemplate(t.stepWagesFormula, {
      empWage: fmt(res.empEffectiveWageCents),
      totalWages: fmt(Math.max(state.companyTotalWagesCents, res.empEffectiveWageCents)),
      pct: res.wagesFactorPct.toFixed(2)
    });
    el('auditWagesVal').textContent = fmt(res.wagesShareCents);
    el('auditCapLabel').textContent = fillTemplate(t.stepCapRule, {
      threeMo: fmt(res.threeMonthsSalaryCents),
      avg: fmt(res.threeYearAvgCents)
    });
    el('auditCapVal').textContent = res.hasCapBasis ? fmt(res.statutoryCapCents) : t.bdNotSet;
    el('auditIsrNote').textContent = fillTemplate(t.stepIsrNote, {
      exemptLimit: fmt(res.exemptLimitCents),
      taxable: fmt(res.taxablePtuCents)
    });
  } else {
    renderRosterList(t);
    el('rosterMeta').textContent = fillTemplate(t.rosterSummaryMeta, {
      count: res.rows.length,
      days: res.totalDays,
      wages: fmt(res.totalEffectiveWagesCents)
    });
    el('heroLabel').textContent = t.heroLabelRoster;
    el('heroOutput').textContent = fmt(res.totalFinalCents);
    el('mobStickyVal').textContent = fmt(res.totalFinalCents);

    const pill = el('statusPill');
    pill.textContent = fillTemplate(t.pillRoster, { count: res.rows.length });
    pill.classList.toggle('is-capped', res.totalCapSavedCents > 0);

    el('mismatchWarn').hidden = true;
    const anyTrustCapped = res.rows.some(r => r.trustWageCapped);
    el('trustCapNote').hidden = !anyTrustCapped;
    if (anyTrustCapped) {
      el('trustCapNote').textContent = fillTemplate(t.trustCapNote, { max: fmt(res.trustMaxWageCents) });
    }

    el('bdLabel1').textContent = t.bdDays50;
    el('bdVal1').textContent = fmt(res.halfDaysPoolCents);
    el('bdLabel2').textContent = t.bdWages50;
    el('bdVal2').textContent = fmt(res.halfWagesPoolCents);
    el('bdLabel3').textContent = t.bdUncapped;
    el('bdVal3').textContent = fmt(res.totalUncappedCents);
    el('bdLabel4').textContent = t.bdSaved;
    el('bdVal4').textContent = fmt(res.totalCapSavedCents);
    el('bdLabel5').textContent = t.bdExempt;
    el('bdVal5').textContent = fmt(res.totalExemptCents);
    el('bdLabel6').textContent = t.bdTaxable;
    el('bdVal6').textContent = fmt(res.totalTaxableCents);

    const tbody = el('rosterTableBody');
    tbody.textContent = '';
    for (const r of res.rows) {
      const tr = document.createElement('tr');

      const empTd = document.createElement('td');
      const nameSpan = document.createElement('span');
      nameSpan.className = 'tbl-emp-name';
      nameSpan.textContent = r.name;
      const subSpan = document.createElement('span');
      subSpan.className = 'tbl-emp-sub';
      subSpan.dir = 'ltr';
      subSpan.textContent = `${r.days}d · ${fmtShort(r.effectiveWageCents)}`;
      empTd.append(nameSpan, subSpan);
      tr.append(empTd);

      const cells = [
        { text: fmtShort(r.uncappedCents), cls: 'num' },
        { text: r.hasCapBasis ? fmtShort(r.capLimitCents) : '—', cls: 'num' },
        { text: fmtShort(r.finalCents), cls: 'num accent-text' },
        { text: fmtShort(r.taxableCents), cls: 'num' }
      ];
      for (const c of cells) {
        const td = document.createElement('td');
        td.className = c.cls;
        td.dir = 'ltr';
        td.textContent = c.text;
        tr.append(td);
      }
      tbody.append(tr);
    }
  }
}

function translate() {
  const code = currentLang();
  const t = messages[code];
  document.documentElement.lang = code;
  document.documentElement.dir = code === 'ar' ? 'rtl' : 'ltr';
  language.options[0].textContent = t.auto;
  language.value = choice || 'auto';
  for (const id of ['language', 'help', 'close']) {
    const node = el(id);
    if (node) node.setAttribute('aria-label', t[id]);
  }
  for (const node of document.querySelectorAll('[data-text]')) {
    const key = node.dataset.text;
    if (Object.hasOwn(t, key)) node.textContent = t[key];
  }
  for (const node of document.querySelectorAll('[data-ph]')) {
    const key = node.dataset.ph;
    if (Object.hasOwn(t, key)) node.setAttribute('placeholder', t[key]);
  }
  const moreApps = el('moreApps');
  if (moreApps) moreApps.setAttribute('aria-label', t.moreAppsAria);
  const fb = el('feedback');
  if (fb) {
    const ver = typeof RELEASE === 'string' ? RELEASE : '';
    const params = new URLSearchParams({ app: 'mx-ptu-calc', v: ver, lang: code });
    fb.setAttribute('href', 'https://peterkuo.github.io/webApps/feedback/?' + params.toString());
  }
  render();
}

language.onchange = () => {
  choice = matchLanguage(language.value);
  try {
    if (choice) localStorage.setItem(STORAGE_LANG_KEY, choice);
    else localStorage.removeItem(STORAGE_LANG_KEY);
  } catch {}
  if (location.protocol !== 'file:') {
    const url = new URL(location.href);
    url.searchParams.delete('lang');
    history.replaceState(null, '', url);
  }
  translate();
};

window.addEventListener('languagechange', () => { if (!choice) translate(); });
el('help').onclick = () => dialog.showModal();

// Copy text with Clipboard API + execCommand('copy') offline fallback (R151/R189)
async function copyTextSafe(text, okMsg, failMsg) {
  if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
    try {
      await navigator.clipboard.writeText(text);
      showToast(okMsg);
      return true;
    } catch {}
  }
  try {
    const area = document.createElement('textarea');
    area.value = text;
    area.setAttribute('readonly', '');
    area.style.position = 'fixed';
    area.style.opacity = '0';
    document.body.append(area);
    area.select();
    const ok = document.execCommand('copy');
    area.remove();
    showToast(ok ? okMsg : failMsg);
    return ok;
  } catch {
    showToast(failMsg);
    return false;
  }
}

const shareBtn = el('share');
if (shareBtn) {
  shareBtn.onclick = async () => {
    const t = messages[currentLang()];
    const url = /^https?:$/.test(location.protocol) ? location.origin + location.pathname : '';
    const title = t.appTitle;
    const summary = url ? `${title} — ${url}` : title;
    if (typeof navigator.share === 'function') {
      try {
        await navigator.share(url ? { title, text: title, url } : { title, text: title });
        return;
      } catch (err) {
        if (err && err.name === 'AbortError') return;
      }
    }
    await copyTextSafe(summary, t.shareCopied, t.shareFailed);
  };
}

// Mode & mobile tab handlers
el('modeIndividualBtn').onclick = () => {
  state.mode = 'individual';
  saveState();
  render();
};

el('modeRosterBtn').onclick = () => {
  state.mode = 'roster';
  saveState();
  render();
};

el('mobTabInputs').onclick = () => {
  state.mobileTab = 'inputs';
  saveState();
  render();
};

el('mobTabResult').onclick = () => {
  state.mobileTab = 'result';
  saveState();
  render();
};

el('mobViewResultBtn').onclick = () => {
  state.mobileTab = 'result';
  saveState();
  render();
  window.scrollTo({ top: 0, behavior: 'smooth' });
};

el('poolModePtu').onclick = () => {
  state.poolMode = 'ptu';
  saveState();
  render();
};

el('poolModeProfit').onclick = () => {
  state.poolMode = 'profit';
  saveState();
  render();
};

// Live input listeners
el('poolAmountInput').oninput = e => {
  state.poolInputCents = parseMxnToCents(e.target.value);
  saveState();
  render();
};

el('companyDaysInput').oninput = e => {
  state.companyTotalDays = Math.max(0, Math.round(Number(e.target.value) || 0));
  const empInput = el('empDaysInput');
  if (empInput && empInput.value.trim() !== '') {
    const valid = checkEmpDaysDraft(empInput.value, e.target.value);
    empDaysDraftInvalid = !valid;
    if (valid) state.ind.days = Math.round(Number(empInput.value));
  } else {
    empDaysDraftInvalid = false;
  }
  if (!empDaysDraftInvalid) saveState();
  render();
};

el('companyWagesInput').oninput = e => {
  state.companyTotalWagesCents = parseMxnToCents(e.target.value);
  saveState();
  render();
};

el('umaYearSelect').onchange = e => {
  state.umaYear = e.target.value === '2025' ? '2025' : '2026';
  saveState();
  render();
};

el('empDaysInput').oninput = e => {
  const valid = checkEmpDaysDraft(e.target.value, el('companyDaysInput').value);
  empDaysDraftInvalid = !valid;
  if (valid) {
    state.ind.days = Math.round(Number(e.target.value));
    saveState();
  }
  render();
};

el('empWagesInput').oninput = e => {
  state.ind.annualWageCents = parseMxnToCents(e.target.value);
  saveState();
  render();
};

el('empMonthlyInput').oninput = e => {
  state.ind.monthlySalaryCents = parseMxnToCents(e.target.value);
  saveState();
  render();
};

el('empAvgInput').oninput = e => {
  state.ind.threeYearAvgCents = parseMxnToCents(e.target.value);
  saveState();
  render();
};

el('indTrustCheck').onchange = e => {
  state.ind.trustCapEnabled = Boolean(e.target.checked);
  saveState();
  render();
};

el('indHighestBaseInput').oninput = e => {
  state.ind.highestBaseAnnualWageCents = parseMxnToCents(e.target.value);
  saveState();
  render();
};

el('indOneMonthCheck').onchange = e => {
  state.ind.oneMonthCapEnabled = Boolean(e.target.checked);
  saveState();
  render();
};

el('rosterTrustCheck').onchange = e => {
  state.roster.trustCapEnabled = Boolean(e.target.checked);
  saveState();
  render();
};

el('rosterOneMonthCheck').onchange = e => {
  state.roster.oneMonthCapEnabled = Boolean(e.target.checked);
  saveState();
  render();
};

el('addEmpForm').onsubmit = e => {
  e.preventDefault();
  const name = el('newEmpName').value.trim();
  const days = Math.min(366, Math.max(0, Math.round(Number(el('newEmpDays').value) || 0)));
  const annualWageCents = parseMxnToCents(el('newEmpWage').value);
  const monthlySalaryCents = parseMxnToCents(el('newEmpMonthly').value) || Math.round(annualWageCents / 12);
  const threeYearAvgCents = parseMxnToCents(el('newEmpAvg').value);
  const isTrust = Boolean(el('newEmpTrust').checked);

  if (!name && days === 0 && annualWageCents === 0) {
    el('newEmpName').focus();
    showToast(messages[currentLang()].empEmptyWarn);
    return;
  }

  state.roster.employees.push({
    id: 'emp_' + Date.now().toString(36) + '_' + Math.random().toString(36).slice(2, 6),
    name: name || `#${state.roster.employees.length + 1}`,
    days,
    annualWageCents,
    monthlySalaryCents,
    threeYearAvgCents,
    isTrust
  });

  el('newEmpName').value = '';
  el('newEmpDays').value = '';
  el('newEmpWage').value = '';
  el('newEmpMonthly').value = '';
  el('newEmpAvg').value = '';
  el('newEmpTrust').checked = false;

  saveState();
  render();
};

el('loadSampleBtn').onclick = () => {
  const t = messages[currentLang()];
  const prev = cloneState(state);
  const sample = createSampleState();
  sample.mode = state.mode;
  sample.mobileTab = state.mobileTab;
  state = sample;
  empDaysDraftInvalid = false;
  saveState();
  syncInputsFromState();
  render();
  showToast(t.sampleLoaded, {
    durationMs: 4000,
    onUndo: () => {
      state = prev;
      empDaysDraftInvalid = false;
      saveState();
      syncInputsFromState();
      render();
    }
  });
};

el('resetBtn').onclick = () => {
  const t = messages[currentLang()];
  const prev = cloneState(state);
  const empty = createEmptyState();
  empty.mode = state.mode;
  empty.mobileTab = state.mobileTab;
  state = empty;
  empDaysDraftInvalid = false;
  saveState();
  syncInputsFromState();
  render();
  showToast(t.resetDone, {
    durationMs: 4000,
    onUndo: () => {
      state = prev;
      empDaysDraftInvalid = false;
      saveState();
      syncInputsFromState();
      render();
    }
  });
};

el('copySummaryBtn').onclick = async () => {
  const t = messages[currentLang()];
  const { mode, res } = getActiveCalculation();
  let text = '';
  if (mode === 'roster') {
    text = fillTemplate(t.summaryRosterTemplate, {
      count: res.rows.length,
      umaYear: state.umaYear,
      pool: fmt(res.ptuPoolCents),
      uncapped: fmt(res.totalUncappedCents),
      final: fmt(res.totalFinalCents),
      exempt: fmt(res.totalExemptCents),
      taxable: fmt(res.totalTaxableCents)
    });
  } else {
    text = fillTemplate(t.summaryIndTemplate, {
      umaYear: state.umaYear,
      pool: fmt(res.ptuPoolCents),
      daysShare: fmt(res.daysShareCents),
      wagesShare: fmt(res.wagesShareCents),
      uncapped: fmt(res.uncappedPtuCents),
      cap: res.hasCapBasis ? fmt(res.statutoryCapCents) : t.bdNotSet,
      final: fmt(res.finalPtuCents),
      exempt: fmt(res.exemptPtuCents),
      taxable: fmt(res.taxablePtuCents)
    });
  }
  await copyTextSafe(text, t.copied, t.copyFallback);
};

el('exportCsvBtn').onclick = () => {
  const t = messages[currentLang()];
  const { mode, res } = getActiveCalculation();
  if (mode !== 'roster') return;
  const csv = buildRosterCsv(res, {
    name: t.colEmployee,
    days: t.colDays,
    wage: t.colWage,
    daysShare: t.bdDays50,
    wagesShare: t.bdWages50,
    uncapped: t.bdUncapped,
    cap: t.colCap,
    final: t.colFinal,
    exempt: t.bdExempt,
    taxable: t.colTaxable
  });
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.setAttribute('href', url);
  a.setAttribute('download', `mx-ptu-${state.umaYear}.csv`);
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
  showToast(t.csvExported);
};

el('printBtn').onclick = () => {
  window.print();
};

function isSafeToReload() {
  const active = document.activeElement;
  if (active && (active.tagName === 'INPUT' || active.tagName === 'TEXTAREA')) return false;
  return true;
}

syncInputsFromState();
translate();

if (typeof module !== 'undefined') {
  module.exports = { isSafeToReload };
}

/* taione-share-result-v1 */
;(function () {
  if (typeof document === 'undefined' || typeof window === 'undefined') return;
  function getFields() {
    var form = document.querySelector('main form') || document.querySelector('form') || document.querySelector('main') || document.body;
    if (!form) return [];
    var out = [];
    var nodes = form.querySelectorAll('input, select');
    for (var i = 0; i < nodes.length; i++) {
      var el = nodes[i];
      if (!el.id || el.id === 'langSelect' || el.id === 'manualCopyArea' || el.id === 'manualCopyInput') continue;
      if (el.type === 'hidden' || el.type === 'file' || el.type === 'button' || el.type === 'submit' || el.type === 'reset') continue;
      out.push(el);
    }
    return out;
  }
  function encodeState() {
    var fields = getFields();
    var obj = {};
    for (var i = 0; i < fields.length; i++) {
      var el = fields[i];
      if (el.type === 'checkbox') obj[el.id] = el.checked ? 1 : 0;
      else if (el.type === 'radio') { if (el.checked) obj[el.id] = 1; }
      else if (el.value !== '') obj[el.id] = el.value;
    }
    try { return encodeURIComponent(JSON.stringify(obj)); } catch (_) { return ''; }
  }
  function applyHashState() {
    var h = location.hash || '';
    if (h.indexOf('#s=') !== 0) return;
    var raw = h.slice(3);
    if (!raw || raw.length > 4096) return;
    var data;
    try { data = JSON.parse(decodeURIComponent(raw)); } catch (_) { return; }
    if (!data || typeof data !== 'object' || Array.isArray(data)) return;
    var fields = getFields();
    var changed = false;
    for (var i = 0; i < fields.length; i++) {
      var el = fields[i];
      if (!Object.prototype.hasOwnProperty.call(data, el.id)) continue;
      var val = data[el.id];
      if (el.type === 'checkbox') {
        el.checked = Boolean(val);
        el.dispatchEvent(new Event('change', { bubbles: true }));
        changed = true;
      } else if (el.type === 'radio') {
        if (val) { el.checked = true; el.dispatchEvent(new Event('change', { bubbles: true })); changed = true; }
      } else if (typeof val === 'string' || typeof val === 'number') {
        el.value = String(val);
        el.dispatchEvent(new Event(el.tagName === 'SELECT' ? 'change' : 'input', { bubbles: true }));
        changed = true;
      }
    }
    if (changed && typeof window.recalc === 'function') { try { window.recalc(); } catch (_) {} }
  }
  function buildSummary() {
    var lines = [document.title || 'TaiOne'];
    for (var i = 0; i < 4; i++) {
      var v = document.getElementById('kpi' + i + 'Val');
      if (!v) continue;
      var txt = (v.textContent || '').trim();
      if (!txt || txt === '—' || txt === '-') continue;
      var card = v.closest('.kpi, .kpi-card, .metric, div');
      var lblEl = card ? card.querySelector('.kpi-label, .label, dt, small, span') : null;
      var lbl = lblEl && lblEl !== v ? (lblEl.textContent || '').trim() : '';
      lines.push(lbl ? (lbl + ': ' + txt) : txt);
    }
    if (lines.length === 1) {
      var dts = document.querySelectorAll('main dt');
      for (var j = 0; j < Math.min(4, dts.length); j++) {
        var dd = dts[j].nextElementSibling;
        if (dd && dd.tagName === 'DD' && (dd.textContent || '').trim() && (dd.textContent || '').trim() !== '—') {
          lines.push((dts[j].textContent || '').trim() + ': ' + (dd.textContent || '').trim());
        }
      }
    }
    var isHttp = /^https?:$/.test(location.protocol);
    var url = '';
    if (isHttp) {
      var enc = encodeState();
      url = location.origin + location.pathname + (location.search || '') + (enc ? '#s=' + enc : '');
      lines.push(url);
    }
    return { title: document.title || 'TaiOne', text: lines.join('\n'), url: url };
  }
  function getMsg(key, fallback) {
    var lang = document.documentElement.lang || 'en';
    var M = (typeof messages === 'object' && messages) ? messages : (window.messages || null);
    if (M) {
      var d = M[lang] || M[lang.split('-')[0]] || M.en;
      if (d && d[key]) return d[key];
    }
    return fallback;
  }
  function initShareResult() {
    applyHashState();
    var btn = document.getElementById('shareResultBtn');
    if (!btn) return;
    var copyBtn = document.getElementById('copyBtn');
    if (copyBtn && typeof MutationObserver !== 'undefined') {
      btn.disabled = !!copyBtn.disabled;
      new MutationObserver(function () { btn.disabled = !!copyBtn.disabled; })
        .observe(copyBtn, { attributes: true, attributeFilter: ['disabled'] });
    }
    btn.addEventListener('click', function () {
      var payload = buildSummary();
      if (navigator.share) {
        var shareData = payload.url ? { title: payload.title, text: payload.text, url: payload.url } : { title: payload.title, text: payload.text };
        navigator.share(shareData).catch(function (err) {
          if (err && err.name === 'AbortError') return;
          fallbackCopy(payload.text, btn);
        });
        return;
      }
      fallbackCopy(payload.text, btn);
    });
  }
  function fallbackCopy(text, btn) {
    var orig = btn.textContent;
    var okMsg = getMsg('shareCopied', 'Copied');
    var showOk = function () {
      btn.textContent = okMsg;
      setTimeout(function () { btn.textContent = getMsg('shareResult', orig); }, 1800);
    };
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(showOk).catch(function () { showManual(text); });
    } else {
      showManual(text);
    }
  }
  function showManual(text) {
    var box = document.getElementById('manualCopyBox');
    var area = document.getElementById('manualCopyArea') || document.getElementById('manualCopyInput');
    if (box && area) {
      area.value = text;
      box.hidden = false;
      area.focus();
      area.select();
    }
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { setTimeout(initShareResult, 0); });
  else setTimeout(initShareResult, 0);
})();
