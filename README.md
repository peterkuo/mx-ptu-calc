# MX PTU Profit Sharing (`mx-ptu-calc`)

An offline-first statutory profit-sharing (**PTU — Participación de los Trabajadores en las Utilidades**) calculator for **Mexico** (`data-region="MX"`), following the Mexican Federal Labor Law (*Ley Federal del Trabajo*, Art. 117–131) and Income Tax Law (*LISR*, Art. 93 XIV).

## Features

- **Individual PTU & Company Roster Split**:
  - **Individual PTU**: Estimate an employee's payout from either the 10% distributable PTU pool or total taxable profit (`× 10%`), split **50% by days worked** and **50% by base annual wages** (*cuota diaria*).
  - **Company Split**: Allocate a company PTU pool across an entire employee roster using exact integer centavos (`BigInt` + Hamilton largest-remainder method) with zero rounding drift, plus **UTF-8 BOM CSV export** (formula-injection guarded).
- **2021 Statutory Cap (LFT Art. 127 VIII)**: Automatically enforces the greater of **3 months' salary** or the **3-year average PTU received**.
- **Statutory Exceptions (Collapsed by Default)**: Optional toggles for trust employees' wage cap (*trabajadores de confianza*, Art. 127 II: highest base/unionized wage + 20%) and 1-month cap for personal-service firms (Art. 127 III).
- **15 UMA Tax Exemption (LISR Art. 93 XIV)**: Splits final PTU into ISR-exempt (up to 15 daily UMA: **$1,759.65 MXN** in 2026 at $117.31/day, or **$1,697.10 MXN** in 2025 at $113.14/day) and taxable excess (*PTU gravada*).
- **Printable A4 Statement & Offline Single File**: Press **Print A4** for a clean A4 breakdown sheet, or download `offline.html` (`Ctrl+S` / `⌘S`) for standalone offline use.

## Verification

```powershell
node tools/prepare-preview.mjs
node --test tools/verify.mjs
node ../webapp-kit/tools/stability-lint.mjs mx-ptu-calc --strict
node ../webapp-kit/tools/stability-smoke.mjs mx-ptu-calc
```

## Disclaimer

For local estimation and reference only; not official legal, labor, or tax advice. Confirm final PTU declarations with STPS, SAT, INEGI UMA updates, and your payroll/tax advisor.

## License

MIT License — © 2026 TaiOne.
