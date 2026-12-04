# 山河鐵血：盧溝曉月 — 待修與待決策清單

基準：main HEAD fb2a60b17f3c647c62ed310d2731385e34753de0。

本清單把「可由現有程式或資料直接證實的問題」與「需要使用者決策的設計問題」分開。未有證據的項目不視為已批准功能。

## P1 — 版本資料一致性

### SH-BL-001：同步 build-info、manifest 與 index 版本

目前發現三處版本不同步：

- build-info.json：version 0.28、release ART-31。
- index.html：Web Preview 0.27。
- manifest.json：version 0.25。

ART-32 已更新三張敵軍 WebP，但沒有同步這些 metadata。

### SH-BL-002：修正錯誤的來源 Commit

- build-info.json 的 base_commit 指向 2308ee75674a720e0679dfebe13c897e8bcfd379；該提交屬於 Taipei Courier ART-18，不是山河鐵血。
- manifest.json 的 source_commit 指向 19616e0626b613e9b0c71e019449304443c9dcd7；該提交亦屬 Taipei Courier，不是山河鐵血。

應改為可核實的山河鐵血來源 SHA，並記錄 ART-32。

### SH-BL-003：更新 Manifest 素材雜湊與 QA 狀態

- manifest 仍列出 enemy_rifle.svg、enemy_charger.svg、enemy_heavy.svg；目前主線正式敵軍素材已是 WebP。
- manifest 的 browser_verified=false、qa=NOT_RUN_USER_REQUEST 與 ART-32 最新 CI 成功結果不一致。
- 應同步所有實際素材檔案與 SHA，不要只改版本文字。
- production_approved=false 應維持，直到正式核准。

## P1 — 角色與玩法規格

### SH-BL-004：統一女主角正式姓名

目前遊戲 UI 與程式素材 ID 使用林婉清／lin_wanqing；部分雙主角概念圖、像素規格表及 ART-32 更新表使用林婉晴。需要正式定名後再統一 UI、文件與素材命名。

### SH-BL-005：確認突擊兵投擲手榴彈行為

早期敵軍動畫資產表為突擊兵規劃投擲動作；目前 game.js 中 charger 的攻擊是接近玩家後近戰傷害，沒有找到敵軍手榴彈投擲實作。需決定是更新動畫規格，還是新增投擲行為；不可把設計表當成已完成的遊戲功能。

### SH-BL-006：完成完整人工實機驗收

目前 ART-32 的 Browser CI 與 Pages deployment 均成功，但尚未找到完整人工遊玩紀錄。人工驗收至少應涵蓋：

- 兩名主角各完成一次關卡。
- 三波敵軍、平台跳躍與高低差射擊。
- 三名平民救援。
- 機槍、散彈槍、火焰槍、火箭炮與手榴彈。
- 戰車登乘、移動、射擊及下車。
- 10 個可破壞物件與爆炸連鎖。
- 裝甲列車三階段 Boss。
- 失敗、重試與重新開始。

人工驗收結果需記錄瀏覽器、解析度、操作方式、實際結果與缺陷，不可用 CI PASS 代替。

## P1 — 尚未定稿的企劃

### SH-BL-007：劇情與人物背景

目前有 1937 抗戰時期、國軍與日軍陣營，以及兩位主角的視覺素材；尚未找到完整劇情梗概、人物傳記、角色關係、任務敘事與結局定稿。需由使用者決策。

### SH-BL-008：歷史考證範圍

目前 build-info 說明美術是生成式歷史風格，而非檔案級制服復原。若產品定位要求歷史準確，需另行核對軍服、徽章、頭盔、武器、戰車與鐵道場景。

### SH-BL-009：最終平台與引擎

目前只有 Three.js WebGL 網頁原型；沒有 Godot 匯出專案。最終是否維持 WebGL 或移植其他引擎，需獨立決策及驗收。

## P2 — 尚未建立的產品能力／待決策

### SH-BL-010：音訊規格

目前頁面 footer 標示無正式音樂；倉庫現有素材清單也沒有正式音樂檔。音樂、音效及混音規格尚未定稿。

### SH-BL-011：非鍵盤操作

目前操作說明以鍵盤為主，尚未找到觸控及遊戲手把的完成證據。是否支援及如何驗收待決策。

## 分支風險

### SH-BL-012：舊 ART-24 分支分歧

feat/art-24-enemy-navigation-20261204 相對 main ahead 8、behind 29，且包含舊預覽路徑。不要直接合併；main 已有 V0.22 敵軍導航版本。

## 本次文件提交範圍

本次只新增專案文件，不修改遊戲程式、素材、碰撞體積、遊戲數值、版本 metadata 或舊分支。以上待修項目保留給後續逐項處理。
