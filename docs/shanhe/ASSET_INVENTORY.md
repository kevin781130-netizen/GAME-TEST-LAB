# 山河鐵血：盧溝曉月 — 程式與素材盤點

盤點基準：main HEAD fb2a60b17f3c647c62ed310d2731385e34753de0。

## 1. 正式可玩目錄

目前主線可玩目錄：

shanhe-iron-blood-preview-v022/

主要檔案：

- index.html
- game.js
- build-info.json
- manifest.json
- qa.cjs

目前有 17 個 JavaScript 模組、36 個圖像素材，以及入口、版本資訊、Manifest、QA 測試檔。

## 2. JavaScript 模組（17）

| 檔案 | 責任 |
|---|---|
| actions.js | 玩家射擊、近戰、受擊、死亡動作曲線 |
| aim-pose.js | 方向瞄準姿勢插值 |
| arcade-feedback.js | 連殺分數、火焰／煙霧／爆炸視覺回饋 |
| crouch.js | 專用蹲姿與腿部姿勢 |
| enemy-motion.js | 敵軍圖像裁切、移動、瞄準、受擊及倒地 |
| enemy-navigation.js | 平台圖、路徑搜尋、跳躍、落下、射線遮擋及射程 |
| environment.js | 場景材質、霧氣、煙柱、接地陰影及環境粒子 |
| fx.js | 共用特效入口 |
| game.js | 遊戲主迴圈、狀態、角色、敵軍、戰車、Boss、HUD |
| grip.js | 玩家手臂、雙手握槍與槍口位置 |
| impact.js | 受擊火花、衝擊環、鏡頭震動與減少動態效果 |
| machine-motion.js | 戰車履帶、懸吊、接地與機械運動 |
| motion.js | 玩家基本動作與 Cutout 姿勢 |
| platforms.js | 12 個單向平台、跳躍與落地判定 |
| props.js | 10 個可破壞物件、碰撞與遮擋 |
| rescue.js | 三名平民救援及補給 |
| weapons.js | 武器參數、拾取、備彈及切換 |

## 3. 圖像素材（36）

### 3.1 主角（2）

- assets/zhao_tieshan.webp
- assets/lin_wanqing.webp

### 3.2 日軍敵兵（3）

- assets/enemy_rifle.webp
- assets/enemy_charger.webp
- assets/enemy_heavy.webp

目前三張敵兵素材均為 112×160 RGBA WebP，ART-32 更新金色星徽／鋼盔／戰鬥帽外觀。敵兵獨立武器圖層不烘焙進角色貼圖。

### 3.3 Boss（5）

- assets/boss_core.svg
- assets/boss_damage.svg
- assets/boss_engine.svg
- assets/boss_hull.svg
- assets/boss_turret.svg

### 3.4 場景（9）

- assets/stage_bridge.svg
- assets/stage_gate.svg
- assets/stage_mountains.svg
- assets/stage_rail_depot.svg
- assets/stage_reeds.svg
- assets/stage_road.svg
- assets/stage_rubble.svg
- assets/stage_sky.svg
- assets/stage_village.svg

### 3.5 戰車（4）

- assets/tank_barrel.svg
- assets/tank_hull.svg
- assets/tank_turret.svg
- assets/tank_wheel.svg

### 3.6 武器（8）

- assets/weapon_bayonet.svg
- assets/weapon_default.svg
- assets/weapon_flame.svg
- assets/weapon_heavy.svg
- assets/weapon_machine_gun.svg
- assets/weapon_melee.svg
- assets/weapon_rocket.svg
- assets/weapon_shotgun.svg

weapon_bayonet.svg 是敵軍刺刀武器視覺層；其餘素材配合玩家武器與重型武器視覺。

### 3.7 特效（5）

- assets/burst.svg
- assets/fx_impact.svg
- assets/fx_muzzle.svg
- assets/fx_pickup.svg
- assets/fx_smoke.svg

## 4. 非圖像支援檔案

- build-info.json：版本、功能摘要、QA 記錄及產品核准狀態。
- manifest.json：資產雜湊與版本／QA 狀態。
- index.html：UI、HUD、操作說明與 Three.js 模組載入。
- qa.cjs：Playwright Chromium 整合驗收。
- .github/workflows/shanhe-integrated-qa.yml：GitHub Actions 工作流程。

注意：build-info、manifest 與 index 的版本資訊目前不同步，且部分 source commit 指向 Taipei Courier；詳見 BACKLOG.md。

## 5. 舊版目錄

shanhe-iron-blood-preview/ 是較早的保留版本目錄。

- 不應與 v022 目錄視為同一個版本。
- 舊目錄的敵軍素材仍有 SVG；目前 v022 主線已改用 WebP。
- 保留舊目錄供差異比對，不應在未審計前覆蓋或刪除。

## 6. 原始角色／動畫參考圖索引

下列 7 張原始參考圖已在專案外部素材庫找到，並檢視內容。它們的二進位原圖目前不在 GAME-TEST-LAB GitHub 目錄中；本文件先建立名稱與用途索引，避免把它們誤認為已經提交到 GitHub。

| 原始檔名 | 用途／內容 | 狀態 |
|---|---|---|
| 趙鐵山與林婉晴：戰地雙影.png | 雙主角寫實概念圖、灰藍軍帽、青天白日徽、服裝與武器方向 | 外部素材庫原圖 |
| 像素國軍與日軍角色規格表.png | 國軍／日軍陣營區分、角色比例、軍帽／鋼盔、星徽與裝備規格 | 外部素材庫原圖 |
| 國軍與日軍像素角色動畫更新表.png | 五名角色 Idle／Run／Aim／Fire／Hurt／Die 動畫對照及 ART-32 更新重點 | 外部素材庫原圖 |
| 山河鐵血：日軍角色像素資產表.png | V0.26 日軍三兵種與主角統一風格、比例及動作表 | 外部素材庫原圖 |
| 日軍敵兵像素動畫資產表.png | 步槍兵、突擊兵、重裝兵的待機、移動、奔跑、射擊／投擲、受傷、倒地動作表 | 外部素材庫原圖 |
| 日軍敵軍像素角色資產表.png | 三種日軍兵種、裝備與像素動畫規格 | 外部素材庫原圖 |
| 像素風日軍敵軍重製角色與動畫表.png | 日軍敵兵重製前期參考，含角色輪廓、裝備與動畫 | 外部素材庫原圖 |

### 參考圖與目前正式素材的差異

- 參考圖曾出現 64×64、96×128、約 112 px 等不同早期規格。
- 目前程式實際使用的敵軍 WebP 為 112×160，並以 56 world units 統一可見高度。
- 參考圖中「林婉晴」與程式 UI 的「林婉清」存在姓名差異。
- 早期動畫板提及突擊兵投擲手榴彈；目前 charger AI 尚未實作敵軍投擲行為。
- ART-32 更新表要求不改角色比例、動畫、碰撞體積與遊戲數值；ART-32 Git commit 只更新三張敵軍 WebP。

## 7. QA 覆蓋檔案

qa.cjs 目前有 28 個整合檢查項目，涵蓋：

- WebGL 啟動與素材載入
- 主角與敵軍貼圖、動作與握槍
- 敵軍平台導航、射程與視線
- 戰車、平台、可破壞物件與彈藥掉落
- 救援、武器拾取、三波敵軍
- Boss 三階段、通關、失敗及重試
- 瀏覽器錯誤與資源回收

最新 main HEAD 的 Browser QA Run 47402338325 成功，Pages deployment Run 47402336443 成功。
