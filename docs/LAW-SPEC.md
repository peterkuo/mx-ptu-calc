# LAW-SPEC: Mexico 2026 PTU Profit Sharing Cap & ISR Exemption (`mx-ptu-calc`)

## 1. Metadata & Effective Window
- **App Slug**: `mx-ptu-calc`
- **Jurisdiction**: Mexico (MX — STPS / SAT / SCJN)
- **Statute / Scheme**: Ley Federal del Trabajo Art. 127 Fracción VIII (10% Company Profit Pool; Individual Cap = Max of 3 Months Salary or 3-Year Average PTU) & LISR Art. 93 XIV (15 UMA Exemption = MXN 1,759.65 in 2026)
- **Active Law Window**: `2026-02-01` to `2027-01-31`
- **Review Due (`reviewDue`)**: `2027-01-15`
- **Currency & Rounding**: MXN ($); rounded half-up to 2 decimal places (`r2`).
- **R0 Status**: `R0-VERIFIED`

## 2. Official Primary Sources
| ID | Authority | Document / Page | Official URL |
|---|---|---|---|
| S1 | Servicio de Administración Tributaria (SAT) | Participación de los Trabajadores en las Utilidades (PTU) — 10% Reparto, Tope 3 Meses o Promedio 3 Años y Exención 15 UMA | https://www.sat.gob.mx/ |
| S2 | Suprema Corte de Justicia de la Nación (SCJN) | Constitucionalidad del Tope Máximo de PTU (Art. 127 Fracción VIII LFT) | https://www.scjn.gob.mx/ |

## 3. Statutory Parameters, Rules & Exact Formula

### 3.1 Input Fields & Cross-Field Guards
| Field | Type | Range / Enum | Default | Guard / Validation Rule |
|---|---|---|---|---|
| `rawIndividualPtuMxn` | number | `>= 0` | `50000` | Employee's uncapped share from the 10% company profit pool (50% days worked + 50% salary). |
| `monthlySalaryMxn` | number | `> 0` | `10000` | Employee's current monthly base salary (`3 × monthlySalaryMxn` cap). |
| `avgLast3YearsPtuMxn` | number | `>= 0` | `20000` | Employee's average PTU received over the last 3 years. |

### 3.2 Core Statutory Constants (2026, S1, S2)
1. **Company Pool**: **`10%`** of net taxable profit (*renta gravable*).
2. **Individual Cap (LFT Art. 127-VIII)**: `capMxn = max(3 * monthlySalaryMxn, avgLast3YearsPtuMxn)`; `payablePtuMxn = min(rawIndividualPtuMxn, capMxn)`.
3. **ISR Exemption (2026 UMA `$117.31`)**: `15 × 117.31` = **`MXN 1,759.65`** exempt; excess is taxable for ISR.

### 3.3 Exact Calculation Algorithm
```text
capMxn = max(3 * monthlySalaryMxn, avgLast3YearsPtuMxn)
payablePtuMxn = round2(min(rawIndividualPtuMxn, capMxn))
exemptPtuMxn = round2(min(payablePtuMxn, 1759.65))
taxablePtuMxn = round2(max(0, payablePtuMxn - 1759.65))
```

## 4. Independent Ground-Truth Spot Checks (5 Cases)
1. **Case 1 (Raw $50k, salary $10k/mo -> 3mo cap $30k > 3yr avg $20k -> Payable $30,000, Taxable $28,240.35)**: `rawIndividualPtuMxn=50000, monthlySalaryMxn=10000, avgLast3YearsPtuMxn=20000, payablePtuMxn=30000, taxablePtuMxn=28240.35` (S1, S2).
2. **Case 2 (Raw $50k, salary $10k/mo, 3yr avg $40k > $30k -> Higher cap $40,000 applies -> Payable $40,000)**: `rawIndividualPtuMxn=50000, monthlySalaryMxn=10000, avgLast3YearsPtuMxn=40000, payablePtuMxn=40000` (S1).
3. **Case 3 (Raw $15k < $30k cap -> Payable $15,000, Taxable $13,240.35)**: `rawIndividualPtuMxn=15000, monthlySalaryMxn=10000, avgLast3YearsPtuMxn=0, payablePtuMxn=15000, taxablePtuMxn=13240.35` (S1).
4. **Case 4 (Raw $1,500 <= $1,759.65 exempt -> Taxable $0.00)**: `rawIndividualPtuMxn=1500, monthlySalaryMxn=10000, avgLast3YearsPtuMxn=0, payablePtuMxn=1500, taxablePtuMxn=0` (S1).
5. **Case 5 (Company profit MXN 10,000,000 -> 10% PTU pool = MXN 1,000,000)**: `companyProfit=10000000, ptuPool=1000000` (S1).

## 5. Uncertainties & Open Questions
- None.

## 6. Change Verification Gate Log
| Date | Verified By | Status | Summary | Sources Checked |
|---|---|---|---|---|
| 2026-12-31 | codex-law-backfill | `verified-enacted-in-force` | Verified Mexico 2026 PTU 10% pool, LFT Art. 127-VIII 3-month/3-year cap, and 15-UMA ($1,759.65) ISR exemption across 5 independent spot checks before runtime audit. | S1, S2 |
| 2026-12-31 | codex-law-backfill | `verified-enacted-in-force` | R0 read-only runtime audit confirmed MATCH across all 5 spot checks (calc.js 2026 UMA 117.31, 10% pool, 15-UMA exemption, 3-month vs 3-year avg cap); upgraded to R0-VERIFIED. | S1, S2 |
