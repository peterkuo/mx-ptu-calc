# mx-ptu-calc 專案知識庫

> 最後壓縮日期：2027-01-01
> 本檔為 `mx-ptu-calc` 專案專屬知識（純標準 Markdown、隨專案 Git 保存；完整規則見 `../webapp-kit/docs/KNOWLEDGE.md`）。

## ⚠️ 待裁決衝突／待確認是否過時

（目前無）

## 🎯 第一層：願景、憲法與真人原話（神聖不可動區）

### 專案願景與「為什麼要做」
- 為墨西哥員工與人資／會計提供一個 100% 本機離線、零上傳的法定員工分紅（PTU）快速精算工具，一屏算出 50/50 分配、2021 雙上限與 15 UMA 免稅／應稅額。

### 🏛️ 不可動憲法原則
- 歸屬 `(A)` 類硬法規地區限定（`data-region="MX"`），Beta 期採雙語 `[es, en]`（首選不支援回退 `en`），摘除 `Beta` 轉正式版前必補齊全 18 語 UI。
- 必須明確標示 `LAW_META`、跨年度逾期黃條（維持開放試算）與結果區／「？」內免責三要素。
- 金額嚴禁浮點乘法直接運算，統一採整數 centavos＋`BigInt` 比例／Hamilton 餘數分配確保零尾差。

### 🗣️ 真人關鍵原話摘錄
- `2026-12-27`：「真人比評審團更貴。減少真人的介入」——出廠前必完成硬防線全綠 ⇄ 獨立評審團 2.1 雙端截圖打分（≥ 90 分且零 P0/P1）閉環。

## 💡 第二層：給人看的技術真相與決策依據（消滅 AI 黑盒）

- `2026-12-28`｜墨西哥大額薪資池乘法溢位風險｜墨西哥企業總年薪（`companyTotalWagesCents`）乘以分配池（`halfWagesPoolCents`）的 centavos 乘積可輕易超過 JS `Number.MAX_SAFE_INTEGER`（`9e15`），因此 `calc.js` 採 `BigInt` 完成乘除四捨五入（`mulDivRoundBigInt`）與 Hamilton 最大餘數分配（`allocateProportionalBigInt`）再轉回整數 centavos｜若未來擴充至千億披索級控股集團仍完全精確不溢位。
- `2026-12-28`｜2026 INEGI UMA 常數｜2026-02-01 起生效之 INEGI 每日 UMA 為 `$117.31 MXN`（15 UMA = `$1,759.65 MXN`），2025 年為 `$113.14 MXN`（15 UMA = `$1,697.10 MXN`）；`reviewDue` 已於 v002 對齊 `docs/LAW-SPEC.md` 改為 `2027-01-15`，屆期後畫面自動亮起低調黃條提醒核對新年度 UMA 公告。
- `2027-01-01`｜`calculator-kit` v1.1.0 單人 DAG ＋ 多人名單 Hamilton 混合架構｜`calculateIndividualPtu` 100% 委派 `CalculatorKit.createCalculatorEngine(CalculatorDescriptor)` 執行（支援 `ruleSets` 跨年與嚴格 `empDays` 0–366 拒絕越界）；`calculateRosterPtu` 複用 `CalculatorKit.divRoundBigInt` 與 `CalculatorKit.serializeCsvWithBom`，並保留舊版 weight→index 平手排序之 BigInt Hamilton 分配，確保 1,000+ 組三方對拍零尾差、零未決差異且完全不閹割多人名單功能。

## ⭐ 第三層：核心決策與踩坑解法

### 關鍵決策（為何這樣做）
- `2026-12-28`｜桌機雙欄 + 手機 2 分頁（`Inputs` / `Result & A4`）＋非固定摘要條｜手機端將 `Est. PTU` 導覽條置於正常文件流並在切至結果分頁時以 `hidden` 隱藏，避免 `position: fixed` 遮擋與重複顯示。
- `2026-12-28`｜Roster 結果表精簡為 5 欄（員工名下副標含天數與薪資）｜避免桌機 `1280×800` 右欄被 7 欄橫向裁切掉最關鍵的 `Final PTU`；完整 10 欄明細保留於 UTF-8 BOM CSV 匯出與 A4 列印。

### 踩坑與解法（防重踩）
- `2026-12-28`｜CSS `~` 兄弟選擇器方向誤寫｜`#mobStickyBar` 放在 `#workspace` 之前時，`.workspace[data-mobile-tab="result"] ~ .mobile-sticky-bar` 無法向上選取；改由 `app.js` 直接同步 `el('mobStickyBar').hidden = (state.mobileTab === 'result')` 根治。
- `2027-01-01`｜`calculator-kit` `lookup.exact` 字串數值輸出型別｜`params` 內的數值字串（如 `"11314"`）經 `lookup.exact` 與 `logic.if` 後仍為字串，導致 R230 boundary 斷言 `'11314' !== 11314`；在 DAG 後接 `math.add($n.umaDailyCentsRaw, { int: "0" })` 強制正規化為 `BigInt` 根治。
- `2027-01-01`｜R202 列印 `[hidden]` 防護｜`style.css` 原將 `[hidden] { display: none !important; }` 限制在 `@media screen`，觸發 `stability-lint --strict` `css-print-hidden-guard` WARN；已改為全域 `[hidden]` 並在 `@media print` 明確保留，防止警示或錯誤訊息於列印外洩。

### 🚫 故意不做／已否決方案
- `2026-12-28`｜不做完整累進 ISR 稅率表精算｜墨西哥 PTU 的 ISR 扣繳可採 Art. 96 LISR 或 Art. 174 RLISR（較優化月均攤算）依個人當月薪資與雇主選擇而異，故本工具精確拆出 `15 UMA 免稅` 與 `應稅差額（PTU gravada）` 並說明法條，不越俎代庖模擬月薪資扣繳全表。

## 📥 第四層：近期討論收件區（待壓縮）

- `2027-01-01`｜v002 同位取代完成：已安裝 `calculator-kit` v1.1.0 單庫編譯產物、對齊 `LAW-SPEC.md` `reviewDue: 2027-01-15`、原生修復 `MX-PTU-CALC-P2-001`、通過 1,255 組三方/守恆對拍與全套硬防線。
