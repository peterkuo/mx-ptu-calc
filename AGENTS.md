# mx-ptu-calc 專案規則

此為獨立的 GitHub Pages Web App。先讀全域指示指定的共用庫，或相鄰的 `../webapp-kit/AGENTS.md` 及其共用章節。無法存取時，讀 [完整規則快照](docs/WEBAPP-RULES.md)。本專案的具體例外優先。用繁體中文溝通。

## 本專案分類與地區範圍

- **分類**：**(A) 類硬法規地區限定 App**，ISO 3166-1 alpha-2 `data-region="MX"`（Mexico）。
- **核心法規**：墨西哥《聯邦勞動法》（LFT Art. 117–131）50% 出勤天數＋50% 計薪工資分紅（10% 應稅利潤）、2021 年修法雙上限（LFT Art. 127 VIII：3 個月薪資 vs 近 3 年平均取高者）、Art. 127 II 信任員工工資上限（最高基層／工會年薪 +20%）、Art. 127 III（1 個月上限）、以及《所得稅法》（LISR Art. 93 XIV）15 日 UMA 免稅額（2026 INEGI UMA $117.31 MXN/日；2025 $113.14 MXN/日）。
- **語系政策（R127）**：Beta 期依 `(A)` 類豁免採雙語 `[es, en]`（`APP_LANGS = ['es', 'en']`，首選不支援自動回退 `en`），`#language` 與 `#share` 均收進「？」彈窗頂端，手機 `<header>` 單行 ≤ 56px。轉正式版時須補齊全 18 語 UI。`tools/directory-names.json` 已填齊全部 18 語系公開名稱並標註適用地區（Mexico）。
- **核心計算與安全性**：所有金額以整數 centavos（1 MXN = 100 centavos）搭配 `BigInt` 比例分攤與 Hamilton 最大餘數法確保零尾差；日期比較使用 `Date.UTC()` 檢核 `LAW_META.reviewDue`；CSV 匯出附 UTF-8 BOM `\uFEFF` 與公式注入跳脫。

## 開發與驗收指令

- 編輯前先依 `../webapp-kit/tools/lock.mjs` 取鎖。
- 修改後依序執行：`node tools/prepare-preview.mjs` → `node --test tools/verify.mjs` → `node ../webapp-kit/tools/stability-lint.mjs mx-ptu-calc --strict` → `node ../webapp-kit/tools/stability-smoke.mjs mx-ptu-calc`。
- 首發建倉與線上發布統一由常駐「GH 發布員」單線執行（`R181`），開發對話不做 `gh repo create` 或 `git push`。
