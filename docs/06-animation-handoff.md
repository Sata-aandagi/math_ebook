# 教學動畫：交接手冊（給接手的 AI / 開發者）

> 這份文件是「接手做 e-book 教學動畫」的入口。它不重抄規則，只講**狀態、環境、工作循環、驗收**，以及規則在哪裡。
> 最後更新：`ebooks-v101`（2026-12-08）。

## 0. 一分鐘狀態

- 專案：`ebook-starter`，兩本書 `books/sm05a`、`books/sm05b`（都是 S4）。
- `sw.js` 的 `CACHE` = **`ebooks-v101`**。這是唯一的 release number：`book.json`、`layout.json`、`solutions.js`、頁圖、影片全部帶 `?v=ebooks-v101`。
- **已部署**：`ebooks-v101` 於 2026-12-08 上線（`https://sata-aandagi.github.io/math_ebook/`，線上 build tag 與 `sw.js` 都是 v101）。之後任何改動都要等老師說 push 才部署，見 §7。
- 交接包（另一部機／另一個 AI 用）在桌面 `ebook-animation-handover\`：`START-HERE.md` ＋ 這份手冊 ＋ `skills/` ＋ 部署腳本 ＋ 整棵 `ebook-starter`（不含 `node_modules`、`reference/`、`.git`）。
- 已做成動畫的題目：
  - `sm05a`：`p1`、`q2`、`q4`、`p3a`、`p3b`
  - `sm05b`：`p1`、`p2`、`q8`
- 未做（仍是 typed 解答）：`sm05b` 的 18 題，見 §6。

## 1. 新機接手：環境與驗收

1. **Python ≥ 3.11**（本機 3.15.2）：`pip install pymupdf pillow numpy`
2. **Node ≥ 18**：`cd tools/qa && npm install --no-audit --no-fund`
3. **Chrome**：本機在 `C:\Program Files\Google\Chrome\Application\chrome.exe`；不同路徑就設 `$env:CHROME`
4. **ffmpeg** 在 PATH（render 影片用）

**驗收（兩個都要過，否則環境未齊）**：

```powershell
cd tools/qa
node guide_audit.mjs sm05b p1      # 應該 exit 0
node check_book.mjs sm05b          # 應該 "OK no blocking problems, 0 warning(s)"
```

## 2. 知識在哪裡（照這個順序讀）

1. `docs/03-authoring-style.md` **§10.1–§10.11** —— 動畫規則的本體（每一節都是一次真實的 feedback 與它量出來的數字）。
2. `docs/chapters/sm05b.md`、`docs/chapters/sm05a.md` —— **為什麼**每條片這樣做：Feedback log 逐輪記錄，Accepted exceptions 記例外。
3. 三個可直接抄的樣板（stage spec）：
   - `books/sm05b/media/guide-p1.html` —— 收縮、3 行 note、右欄、字色、note 對 scrubber 的淨空
   - `books/sm05b/media/guide-p2.html` —— 試數字、general form、長除法、右欄、`factorize completely`
   - `books/sm05b/media/guide-q8.html` —— panel 比 region 高（region ∪ space）、底線、箭嘴、會 fade 的黃帶
4. 對應的 `solutions.js`：`P1_STEPS`、`P2_STEPS`、`Q8_STEPS`（**逐字**照 ANS，不改一字）。
5. 工具：`tools/qa/guide_audit.mjs`、`guide_check.mjs`、`baseline_probe.mjs`、`hint_probe.mjs`、`stage_info.mjs`、`atom_probe.mjs`、`check_book.mjs`、`release_probe.mjs`、`pdf_name_probe.mjs`。

## 3. 一條片的工作循環

```
量 → 改 → 證 → 升 → 報
```

0. **量**：讀 `books/<id>/book.json`（media、region、hints）、`layout.json`（印刷行）、`solutions.js`（tex），再用 `pages/pNN.jpg`（1 pt = 3 px）量墨跡。**永遠用 probe 讀幾何，不要用肉眼**。
1. **改 stage**：開一個 `books/<id>/media/guide-<q>.html`（照樣板），在裡面寫 beat 表、note、marks、recolors、underlines／arrows。
2. **render**：`node tools/render_guide.mjs sm05b <q>`（或樣板裡註明的指令）→ 產出 `guide-<q>.mp4`、`.jpg`（poster）。
3. **改資料**：`solutions.js` 把該題改成 `{ id: "<q>", printed: true, boxes: [] }` ＋ 獨立 `*_STEPS` export；`book.json` 加一條 `media`（`src`、`region`、`poster`、`scrub`、`hints`／`texts` 視情况）。
4. **證**：跑 §4 的清單，每項交數字。
5. **升**：`sw.js` 的 `CACHE` 加一（`v101` → `v102`），重跑 `check_book`（兩本書）＋ `release_probe` ＋ `pdf_name_probe`。
6. **報**：給老師「做咗乜、改前→改後數字、QA 結果、本機＋線上連結、未部署」。

## 4. 每條片的交收清單（缺一不可）

- [ ] stage 是 **1:1**：字級 12.5 px、`baseline_probe` 逐行 ≤ 1 px（$10.3）
- [ ] **idle 面板 0 非白像素**（未播時 video `visibility: hidden`，$10.5）
- [ ] 每個 note／box 對「自己那步」overlap = **0 px²**；`keep` 的 box 對之後每一行 0 px²
- [ ] note／box 對 **scrubber** 0 px²（像素驗，不是 DOM rect，$10.6）
- [ ] 字級 **100%**；放不下就報實際差額與選項，不縮字
- [ ] 顏色：**字色而不是帶**；出場即彩色；標了 `sub: true` 的帶才准 fade（$10.6、$10.11）
- [ ] `guide_audit <id> <q>` **exit 0**
- [ ] `guide_check <id> <q>` **全過**（60 項左右，含 idle、scrubber 像素、panel 對 region）
- [ ] `check_book <id>` **0 warning**
- [ ] `sw.js` `CACHE` 已升；`release_probe` 全過；reader build tag 對得上
- [ ] **未部署**，等老師一句 push

## 5. 十一個最容易踩的坑（每條都在 §10 有完整記錄）

1. **動畫不是重印答案**：要顯示思考過程（為什麼這樣做），不是把 solution 逐行播放。`§10.1`
2. **補 0 係數**的步驟規則與 highlight 範圍。`§10.2`
3. **`linesAt` 是 zero-based beat index**，第 0 行跟 box 出，之後每行用 `grow[k]` —— off-by-one 會令「最後一行 note」與下一個內容拍撞在一起。`§10.4`
4. **idle 空白**：headless Chrome **不會**把 `<video>` 畫進截圖，所以「白幕」測試會假過；要 `visibility: hidden` 才是真的。`§10.5`
5. **字色 vs 帶**：不要用半透明帶去 highlight 文字，直接改字的顏色；一個物件一個 span。`§10.6`
6. **note 唔可以壓 scrubber**：scrubber 在 panel 右下；box 要搬到相關行下面並用像素驗 overlap。`§10.6`
7. **刪一拍要連時間一齊移**：老師引用的秒數可能是上一版。`§10.7`
8. **第二條片起**：先量 reader 的 baseline 才把該題轉 `printed: true`（轉了之後就冇 typed 答案可以量）。`§10.8`
9. **panel 邊要避開印刷框線**；video 高度要**偶數**（H.264/yuv420p）。`§10.9`
10. **一個 bracket 若是商，就著商的綠**；note 高過旁邊的紙就可以佔用「之後才寫的紙」，只要冇一格同時見到兩者。`§10.10`
11. **panel 可以係「region ∪ space」**（答案比 region 高時，唔改印刷頁的做法）；底線與箭嘴是唯一允許的 pointer。`§10.11`

## 6. 待做的題目（sm05b）

全部仍是 typed 解答；region 與 `space` 直接可讀自 `layout.json` / `book.json.extract.overrides`。

| 題 | 頁 | region [x0,y0,x1,y1] | 高 (pt) | space |
| --- | --- | --- | --- | --- |
| q1 | 3 | [140, 630, 512, 782] | 152.0 | 90 |
| q2 | 4 | [66, 95.0, 546, 218.5] | 123.5 | 12 |
| q3 | 4 | [66, 246.5, 546, 371.2] | 124.7 | 32 |
| q4 | 4 | [66, 399.2, 546, 553.3] | 154.1 | 50 |
| q5 | 4 | [140, 585, 512, 782] | 197.0 | 40 |
| q6 | 5 | [140, 95, 512, 282] | 187.0 | 50 |
| q7 | 5 | [140, 330, 512, 490] | 160.0 | – |
| q9 | 6 | [66, 148.9, 546, 419.3] | 270.4 | 212 |
| q10 | 6 | [66, 537.3, 546, 782] | 244.7 | 221 |
| q11 | 7 | [66, 93.2, 546, 265.3] | 172.1 | 200 |
| q12 | 7 | [66, 293.3, 546, 518.8] | 225.5 | 150 |
| q13 | 7 | [66, 546.8, 546, 782] | 235.2 | 196 |
| q14 | 8 | [66, 237.1, 546, 782] | 544.9 | 312 |
| p2b | 10 | [66, 192, 546, 782] | 590.0 | 40 |
| q15 | 11 | [66, 185.1, 546, 782] | 596.9 | 20 |
| q16 | 12 | [66, 183.0, 546, 782] | 599.0 | 6 |
| q17 | 13 | [66, 203.1, 546, 782] | 578.9 | – |
| q18 | 14 | [66, 167.1, 546, 782] | 614.9 | 28 |
| q19 | 15 | [66, 183.1, 546, 782] | 598.9 | 129 |
| q20 | 16 | [66, 221.1, 546, 782] | 560.9 | – |

**先做哪一題**：挑 region 高、`space` 小的（例如 `q1`、`q7`、`q17`、`q20`）練手；高度 590–615 pt 的（`p2b`、`q15`–`q20`）多數要用「region ∪ space」或收縮技巧，照 `q8` 與 `p1` 的做法。

## 7. 不可以做的事

- **不要部署**（`git push` / Pages）。老師說 push 才做；v101 是最後一次經老師批准的上線。部署腳本：本機 `C:\Users\User\.dsh\bot\workspace\deploy_math_ebook.ps1`；交接包內是 `push-to-github.ps1`（可用 `$env:EBOOK_ROOT` 指向任一棵樹）。
- **不要跑 `extract_pages.py`**：`sm05b` 的 `p03`／`p04`／`p05`／`p06` 是手工烘過的頁圖，重跑會由 PDF 重新 render 而覆蓋。
- **不要改 `solutions.js` 的字句**：動畫只加思考步驟，不改原本解答的用字、符號、底線。
- **不要改 region／印刷頁**去遷就動畫，除非先量、先報數字、老師批准。
- **不要縮字**、不要為了塞入而拆 array（行距會變）。
- **改檔要用 UTF-8 的 edit／write 工具**，不要用 PowerShell `Set-Content`（會把數學符號變成亂碼）。

## 8. 給接手的 AI 的開場 prompt（可直接貼）

> 你在這個 repo 做 DSE 數學 e-book（`ebook-starter`）的教學動畫。先讀 `docs/06-animation-handoff.md`（交接手冊），再讀 `docs/03-authoring-style.md` §10.1–§10.11 與 `docs/chapters/sm05b.md` 的 Feedback log。以 `books/sm05b/media/guide-q8.html` 與 `guide-p2.html` 為樣板。
> 工作循環是「量 → 改 → 證 → 升 → 報」：幾何一律用 probe 量（不要肉眼）；每條片要交 `guide_audit` exit 0、`guide_check` 全過、`check_book` 0 warning、`baseline_probe` ≤1 px、idle 0 非白像素；每輪升 `sw.js` 的 `CACHE`。**不要部署**，等老師說 push。完成一條片後回報：拍表、改前→改後數字、QA 結果、本機連結。
