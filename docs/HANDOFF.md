# mx-ptu-calc 交接紀錄

## 基本資料與分類

- **Slug / 資料夾**：`mx-ptu-calc`（`C:\projects\webApp\mx-ptu-calc`）
- **顯示名稱**：`MX PTU Profit Sharing`（繁中：墨西哥法定員工分紅 PTU）
- **地區分類**：**(A) 類硬法規地區限定**，`data-region="MX"`（Mexico）
- **目前版號**：`v002 · Beta`（`version.js` = `v002`）
- **語系支援**：雙語 `[es, en]`（`APP_LANGS = ['es', 'en']`，首選不支援自動回退 `en`）；`#language` 與 `#share` 均收進「？」彈窗頂端，手機 `<header>` 實測高度 45.2px（≤ 56px）。
- **法規元資料**：`LAW_META` 由 `calc-descriptor.js`（對齊 R0-VERIFIED `docs/LAW-SPEC.md`）導出（`region: 'MX'`, `taxYear: '2025-2026'`, `effectiveFrom: '2026-02-01'`, `reviewDue: '2027-01-15'`）；跨過 `reviewDue` 自動顯示 `#lawReviewBanner` 黃條並維持開放試算。

## 獨立評審團 2.1 與硬防線實測

- **評審團 2.1 最終評分**：**94 / 100**（第 2 輪複驗放行，**0 P0 / 0 P1**；第 1 輪 84/100 發現的 3 項 P1 與 3 項 P2 已全數修復並複驗通過；第 2 輪 3 項 P2 微調亦於收尾前順手補齊並重跑全套硬防線）。
- **合規底線燈號**：R105 / R110 / R099 / R053 / R127 / R130 / R170 / R203 全數 **Pass**。
- **自動化驗收**（最終編輯後全綠重跑）：
  - `node --test tools/verify.mjs`：**19/19 Pass**（含 `LAW_META`、`reviewDue`、50/50 整數分＋BigInt＋Hamilton 零尾差、2021 雙上限、15 UMA 免稅、CSV BOM＋公式跳脫、18 語公開名稱與離線單檔白名單）。
  - `node ../webapp-kit/tools/stability-lint.mjs mx-ptu-calc --strict`：**0 error(s), 0 warn(s)**。
  - `node ../webapp-kit/tools/stability-smoke.mjs mx-ptu-calc`：**8/8 gates Pass**（無頭 Edge 雙端 1280×800 與 390×844 / 844×390 零水平溢位、零重疊遮擋、快速連點零錯誤）。
  - 雙端實機截圖指標（R2 後）：桌機 `1280×800` `shRatio=1.11`、`headerH=44px`；手機 `390×844` Inputs `shRatio=1.47`、`headerH=45px`、Result `shRatio=1.26`。

## 公開清單 18 語系一句話自然簡介草稿（R040）

| 語系 | 公開名稱（`directory-names.json`） | 一句話自然簡介草稿 |
| --- | --- | --- |
| `en` | MX PTU Profit Sharing (Mexico) | Estimate Mexico LFT PTU profit sharing (50% days + 50% wages), 2021 cap, and 15 UMA tax exemption offline. |
| `zh-TW` | 墨西哥法定員工分紅 PTU | 離線試算墨西哥 LFT 法定員工分紅 PTU（50% 天數＋50% 工資）、2021 雙上限與 15 UMA 免稅額。 |
| `zh-CN` | 墨西哥法定员工分红 PTU | 离线试算墨西哥 LFT 法定员工分红 PTU（50% 天数＋50% 工资）、2021 双上限与 15 UMA 免税额。 |
| `ja` | メキシコ法定利益配分 PTU | メキシコ労働法 PTU（出勤日数50%＋賃金50%）、2021年上限と15 UMA非課税枠をオフライン試算。 |
| `ko` | 멕시코 법정 이익배분 PTU | 멕시코 노동법 PTU(근무일수 50%+임금 50%), 2021년 상한 및 15 UMA 비과세를 오프라인으로 계산합니다. |
| `es` | Calculadora PTU México | Calcula en México el reparto PTU (50% días + 50% salarios), tope 2021 y exención de 15 UMA sin conexión. |
| `pt` | Divisão de Lucros PTU México | Estime offline a participação nos lucros PTU do México (50% dias + 50% salários), teto 2021 e isenção de 15 UMA. |
| `fr` | Participation PTU Mexique | Estimez hors ligne la participation PTU au Mexique (50 % jours + 50 % salaires), plafond 2021 et exonération 15 UMA. |
| `de` | Mexiko PTU-Gewinnbeteiligung | Mexikanische PTU-Gewinnbeteiligung (50 % Tage + 50 % Lohn), 2021-Obergrenze und 15-UMA-Freibetrag offline berechnen. |
| `it` | Utili Dipendenti PTU Messico | Calcola offline la partecipazione PTU in Messico (50% giorni + 50% salari), tetto 2021 ed esenzione 15 UMA. |
| `ru` | Расчёт PTU (Мексика) | Офлайн-расчёт доли прибыли PTU в Мексике (50% дни + 50% зарплата), лимит 2021 и льгота 15 UMA. |
| `tr` | Meksika PTU Kâr Paylaşımı | Meksika LFT PTU kâr paylaşımını (%50 gün + %50 maaş), 2021 tavanını ve 15 UMA muafiyetini çevrimdışı hesaplayın. |
| `ar` | حاسبة أرباح PTU المكسيك | احسب حصة أرباح PTU القانونية في المكسيك (50% أيام + 50% أجور) وسقف 2021 وإعفاء 15 UMA دون إنترنت. |
| `hi` | मेक्सिको PTU लाभ विभाजन | मेक्सिको LFT PTU लाभ हिस्सेदारी (50% दिन + 50% वेतन), 2021 सीमा और 15 UMA कर छूट ऑफ़लाइन गणना करें। |
| `bn` | মেক্সিকো PTU লাভ বণ্টন | মেক্সিকো LFT PTU লাভ বণ্টন (৫০% দিন + ৫০% মজুরি), ২০২১ সীমা ও ১৫ UMA কর ছাড় অফলাইনে হিসাব করুন। |
| `id` | Kalkulator PTU Meksiko | Hitung bagi hasil PTU Meksiko (50% hari + 50% upah), batas 2021, dan bebas pajak 15 UMA secara luring. |
| `vi` | Chia lợi nhuận PTU Mexico | Ước tính ngoại tuyến chia lợi nhuận PTU Mexico (50% ngày + 50% lương), trần 2021 và miễn thuế 15 UMA. |
| `th` | คำนวณส่วนแบ่งกำไร PTU เม็กซิโก | คำนวณส่วนแบ่งกำไร PTU ของเม็กซิโก (50% วันทำงาน + 50% ค่าจ้าง) เพดานปี 2021 และยกเว้นภาษี 15 UMA แบบออฟไลน์ |

## 發布狀態

- 已完成乾淨本機 Git 提交（`main`）與 Local 清單登記，並已釋放鎖。
- **待 GH 發布員統一建倉、推送、啟用 Pages 與投遞 directory-queue**（本對話依 R181 單線解耦規範不執行 `gh repo create` 或 `git push`）。

## GitHub 發布紀錄（GH 發布員）
- **發布時間**：2026-12-28T01:18:10.524Z
- **GitHub 儲存庫**：https://github.com/peterkuo/mx-ptu-calc（Public，分支 `main`）
- **Pages 來源**：`main` 根目錄（`/`）
- **正式網址**：https://peterkuo.github.io/mx-ptu-calc/
- **發布版號**：v001
- **公關佇列**：已透過 `publish-app.mjs mx-ptu-calc --sync --queue` 投遞至 `webApps` 待合批收錄。

## v002 `calculator-kit` v1.1.0 同位取代（A 軌交付）

- **基準快照**：線上正式版 `origin/main` = `6b1f7f4`（`v001`）；前次 `HEAD` = `b826528`（`docs/LAW-SPEC.md` R0-VERIFIED）；併入本機未提交 `MX-PTU-CALC-P2-001`（`367` / `-1` 天越界阻擋與跨欄位 `≤ Total` 保護，改為原生整合至 `app.js`、`locales.js`、`style.css` 與 `descriptor.json` 引擎）。
- **Parity Matrix 摘要（零功能閹割）**：
  - `preserved`：10% 利潤池/直接池 50/50 `BigInt` 分攤、Hamilton 零尾差多人名單、2021 雙上限（Art. 127 VIII）、信任員工 +20%（Art. 127 II）與 1 個月上限（Art. 127 III）、2026/2025/custom UMA 15 日免稅（`ruleSets` 跨年切換）、名單新增/刪除 Undo、UTF-8 BOM CSV（公式注入防護）、Copy Summary、A4 列印、雙語 `[es, en]`、`mx-ptu-calc.state.v1` 與語言偏好無損續用。
  - `corrected`：`LAW_META.reviewDue` 由 `2027-02-01` 對齊 `docs/LAW-SPEC.md` 核定值 `2027-01-15`；個人出勤天數 `empDays` 嚴格檢核 `0–366` 整數（修正 `MX-PTU-CALC-P2-001` 舊版偷夾 `367→366`、`-1→0`）；`style.css` 補齊全域與 `@media print` 之 `[hidden] { display: none !important; }`（R202）。
  - `improved`：單庫內建 `calc-kit.js`、`calc-descriptor.js`、`tools/calculator-kit/*`、`tools/oracles/index.json`（11 筆獨立 Oracle）、`tools/batch-profile.json`、`tools/batch-probes.mjs`（6 組 R230 probes）；`calc.js` 改為直接委派 `CalculatorKit` + `CalculatorDescriptor` 之薄轉接層。
- **全套驗收（最終全綠）**：
  - 三方對拍（舊引擎 × 新引擎 × 獨立 Oracle）：單人 **1,065 組**（987 有效 0 差異 + 78 越界 `empDays` 修正）＋ 多人名單守恆與變形 **190 組**；**0 未決差異**；突變測試 **5/5** 攔截；`state.v1` 升級與回退演練通過。
  - `node --test tools/verify.mjs`：**19/19 Pass**（新增 `MX-PTU-CALC-P2-001` 與 `reviewDue=2027-01-15` 回歸斷言）。
  - `node ../webapp-kit/tools/verify-calc-app.mjs mx-ptu-calc --require-law-spec --smoke`：**ok: true**（11 Oracles、6 R230 probes、`stability-lint --strict` **0 error / 0 warn**、`stability-smoke` **8/8 gates Pass**）。
  - Chrome CDP 實測（HTTP + `file://offline.html`）：`MX-PTU-CALC-P2-001` 完整序列（`366` → `367` 阻擋 → `-1` 阻擋 → `365` 恢復 → `companyDays=200` 阻擋並保留 `366` → `14600` 恢復）與 `state.v1` 載入續用全過；0 console/page error。
  - 雙端截圖自評（評審團 2.1 標準）：桌機 `1280×800`（`headerH=44px`, `shRatio=1.09`, Roster `shRatio=1.31`）與手機 `390×844`（`headerH=45.2px`, Inputs `shRatio=1.47`, Result `shRatio=1.26`）達 **94 / 100（0 P0 / 0 P1，含 R203 最短路徑）**。
- **R162 自動交付**：已推送 `origin/main` 並執行 `publish-app.mjs mx-ptu-calc --sync --queue` 投遞至 `webApps` 公關佇列。
