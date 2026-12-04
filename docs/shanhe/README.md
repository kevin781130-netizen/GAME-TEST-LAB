# 山河鐵血：盧溝曉月

本目錄是《山河鐵血：盧溝曉月》的專案企劃、實作盤點、驗收證據與待修事項索引。

## 目前基準

- Repository：kevin781130-netizen/GAME-TEST-LAB
- 主線：main
- 本文件建立時的主線 HEAD：`fb2a60b17f3c647c62ed310d2731385e34753de0`
- 目前可玩版本目錄：shanhe-iron-blood-preview-v022/
- 舊版保留目錄：shanhe-iron-blood-preview/
- 狀態：Three.js WebGL 單人可玩原型；manifest 標示 manual-playtest-candidate
- 正式產品核准：尚未核准（build-info.json 與 manifest.json 均為 production_approved=false）

## 文件導覽

- [DEVELOPMENT_PLAN.md](./DEVELOPMENT_PLAN.md)：目前可證實的遊戲企劃、玩法、系統架構與建議開發階段
- [COMPLETED_WORK.md](./COMPLETED_WORK.md)：V0.1–V0.22、ART-23–ART-32 的完成紀錄與 CI／Pages 證據
- [BACKLOG.md](./BACKLOG.md)：已知待修、未驗收事項與待決策問題
- [ASSET_INVENTORY.md](./ASSET_INVENTORY.md)：目前程式模組、36 個遊戲素材、舊版目錄與原始參考圖索引

## 目前可玩內容

- 角色選擇：趙鐵山、林婉清（另一批參考圖使用「林婉晴」，正式名稱待統一）
- 敵軍：日軍步槍兵、突擊兵、重裝兵
- 三個戰區：村落、橋梁、鐵道
- 敵軍平台導航、跳躍、落下與視線／射程判定
- 機槍、散彈槍、火焰槍、火箭炮、手榴彈與刺刀近戰視覺
- 可登乘戰車、可破壞掩體、爆炸桶、彈藥補給
- 三名平民救援、街機分數與連殺
- 三階段裝甲列車 Boss

## 最新驗收證據

以下兩個 Actions 工作流程均針對目前 main HEAD（ART-32 commit）完成且成功：

- [Shanhe Integrated WebGL QA — Run 47402338325](https://github.com/kevin781130-netizen/GAME-TEST-LAB/actions/runs/47402338325)
- [GitHub Pages deployment — Run 47402336443](https://github.com/kevin781130-netizen/GAME-TEST-LAB/actions/runs/47402336443)

目前 qa.cjs 定義 28 個整合檢查項目。CI 成功不等於人工實機驗收，也不等於正式產品核准。

## 重要資料原則

1. 以 main 上的遊戲程式與素材作為目前實際實作依據。
2. 舊參考圖與新素材分開標示，不以舊版規格覆蓋 ART-32。
3. 沒有文件或程式證據的劇情、人物背景、關卡數量與商業規格，一律標示待決策。
4. 不將 CI 成功描述成完整人工驗收。
5. 本次只新增文件，不修改遊戲程式、素材、碰撞體積或遊戲數值。
