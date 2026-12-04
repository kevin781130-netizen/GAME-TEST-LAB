# 已完成工作與驗收證據

盤點基準：main，ART-32 commit fb2a60b17f3c647c62ed310d2731385e34753de0。

## 1. 目前完成狀態摘要

| 領域 | 已有成果 | 狀態 |
|---|---|---|
| 可玩原型 | Three.js WebGL 單人遊戲 | 已存在 |
| 主角 | 趙鐵山、林婉清兩個選角與素材 | 已存在；姓名異體待統一 |
| 日軍 | 步槍兵、突擊兵、重裝兵 | 已存在 |
| 角色動畫 | 移動、瞄準、射擊、蹲姿、翻滾、受擊、倒地等 | 已存在 |
| 敵軍 AI | 平台導航、跳躍、落下、射程與視線判斷 | 已存在 |
| 關卡 | 村落、橋梁、鐵道三區 | 已存在 |
| 武器 | 預設、機槍、散彈槍、火焰槍、火箭炮 | 已存在 |
| 戰車 | 登乘、移動、射擊、機械履帶與懸吊 | 已存在 |
| Boss | 裝甲列車三部件、三階段戰鬥 | 已存在 |
| 救援 | 三名平民與補給獎勵 | 已存在 |
| 可破壞物 | 10 個物件、爆炸桶連鎖、彈藥掉落 | 已存在 |
| 街機回饋 | HUD、分數、連殺、爆炸與受擊特效 | 已存在 |
| 自動化驗收 | Playwright Chromium 28 項整合檢查 | 最新 main CI 成功 |
| Pages | 最新 main HEAD 的 Pages deployment | 成功 |
| 人工實機驗收 | 未找到完整人工驗收紀錄 | 待做 |
| 正式產品核准 | production_approved=false | 尚未核准 |

## 2. V0.1–V0.22 開發里程碑

以下是 Git 歷史可核實的里程碑。版本名稱是提交訊息中的開發標記，不等於正式商業版本。

| 版本 | 完成內容 | Commit |
|---|---|---|
| V0.1 | Three.js 可玩 Greybox 原型 | aadeaccb7e615c8b11aad87738115be8c71ebebd |
| V0.2 | 獨立角色選擇與 Sprite-first 預覽 | ab5d694c68adde1a91b615887cf388e7294342f8 |
| V0.3 | Cutout 動作預覽與六種確定性狀態 | f44a547d7c18547ea2c3423ab832bb566992d064 |
| V0.4 | 原創敵人與武器向量素材 | 513b5b76f274a1a6fa20a0a57ae66475cf935128 |
| V0.5 | 分層戰車與可破壞列車 Boss 美術 | 3cd0d98f49d28516f9b3b65fde7878aba4312683 |
| V0.6 | 原創盧溝曉月場景與視差背景 | ddc3838af62d942cc4205f1e9fe9a2fedf9fcbe3 |
| V0.7 | 有界限的戰鬥特效與街機 HUD | f9ecedb97dde3e21c9c28b2c6dcdc23cf2b4fd66 |
| V0.8 | 整合美術硬化與 Chromium QA workflow | dca94cb17651a2fad43fc654f9d14b8fd7560e89 |
| V0.9 | 改善街機鏡頭構圖、移除道路遮擋 | a338f108c4863dca3eceb3efedbe0ecf1795cd78 |
| V0.10 | 改善主角材質與接地 Cutout 動作 | 5018de4f5f6f611dc50c2cb6c6b2177e8eb54e41 |
| V0.11 | 程序化場景材質、接地陰影與有界限環境效果 | 22283222b9cded012cd95c23bcc1c08443331b6a |
| V0.12 | 敵軍與裝甲機械美術、動態履帶 | d98ca5bbed1ba42a29b0b48b1369b97434f88e95 |
| V0.13 | 有界限的戰鬥衝擊回饋與減少動態效果 | 6adda73d9b471a27bbeaf4d30c615d6296da3186 |
| V0.14 | 修正角色握槍與槍口對齊 | d0ccf95ee8c1710f2e71e445099503f8b81deb71 |
| V0.15 | 上半身與頭部方向瞄準 | 1271360d89ce17b994911176f34552889f9a846a |
| V0.16 | 獨立蹲姿與雙手握槍對齊 | 66c6f1ac523788926466a08e5d8f4e58cc8b30e5 |
| V0.17 | 射擊、近戰、受擊、死亡動作包絡 | 3ad304bb41810f0ce34776c34f44655d93ad0511 |
| V0.18 | 修正敵軍 Alpha 腳底與接地姿勢 | a1d58cbc848cbbee66171ed78e0352ee431bc0f8 |
| V0.19 | 戰車與列車機械運動 | 5ee3013c2507faf45d2b70c4bf63e690b44d7b36 |
| V0.20 | 多層單向戰鬥平台與高台敵人 | 53487a8d7cb1779906a8961b57071eddeb578a32 |
| V0.21 | 可破壞掩體、爆炸桶與彈藥掉落 | 76561bb16d7a78b538cbc9d44321c956e3e84f17 |
| V0.22 | 發佈敵軍平台導航整合預覽 | 5bf8a0d7e22ab86a3aed2b5f75e737626ecdb91e |

## 3. ART-23–ART-32 工作紀錄

| 任務 | 已完成內容 | 證據／狀態 |
|---|---|---|
| ART-23 | 可破壞物件、爆炸連鎖與平台場景整合；記錄 Browser QA／Pages | commit 9ac152291f0b243642d03524e950aa707cdb42a8；CI 與 Pages 成功 |
| ART-24 | 敵軍平台導航、跳躍與垂直戰鬥；發佈 V0.22 | commit 5bf8a0d7e22ab86a3aed2b5f75e737626ecdb91e |
| ART-25 | 三名平民救援、補給獎勵與救援分數 | commit 5be5c71ad28e0fbbab3412c5da8e79dae8d35691；該提交訊息標示 without CI |
| ART-26 | 特殊武器拾取、備彈與武器效果 | commit e119a258db0e46636c7206948ef900a8f2d2c13f；該提交訊息標示 without CI |
| ART-27 | 分層爆炸效果與連殺分數 | commit 3bff0d79e39da97b379af1a5333b95410398f16a；該提交訊息標示 without CI |
| ART-28 | 三種敵軍由 SVG 改為透明 WebP 像素素材 | commit 96e460be92c3450b2c01a0ae881eb2d82953dcbc |
| ART-29 | 驗證三張敵軍 WebP 解碼與啟動素材數量 | commit 4e7aa8b1244433d5c687e812721833703fe30264 |
| ART-30 | 敵軍像素風格與主角統一、統一顯示高度 | commit 15418d1bc4c9ca656523d54657d1e88e82c2f706；後續 CI／Pages 成功 |
| ART-31 | 敵軍武器獨立圖層、瞄準旋轉與射擊後座力 | commit 866f66a853769d1d047642c5a31d6ddbed31e6c4；後續修正並記錄於 5bb963fee3ce5a70fe11bebdd11480793fdc7bdd |
| ART-32 | 更新三種日軍敵兵頭盔／戰鬥帽金色星徽素材 | commit fb2a60b17f3c647c62ed310d2731385e34753de0 |

ART-25、ART-26、ART-27 的原始提交明確標示 without CI；本表不把那些提交單獨描述為已通過 CI。不過目前 main 的整合 QA 已涵蓋救援、武器拾取、爆炸與分數系統，並於 ART-32 SHA 上成功。

## 4. ART-32 素材更新內容

ART-32 commit 只修改三張敵軍 WebP 圖像素材：

- enemy_rifle.webp
- enemy_charger.webp
- enemy_heavy.webp

角色視覺目標：

- 日軍鋼盔／戰鬥帽加金色星徽。
- 保持步槍兵、突擊兵、重裝兵的兵種區別。
- 保留原有角色比例、動畫結構與獨立武器圖層。
- 不修改敵軍 AI、戰鬥數值、碰撞體積或關卡配置。

此提交沒有同步更新 build-info.json、manifest.json、index.html 的版本標記；詳見 BACKLOG.md。

## 5. 最新自動化驗收

### ART-32 主線 SHA

fb2a60b17f3c647c62ed310d2731385e34753de0

### Browser QA

- Workflow：Shanhe Integrated WebGL QA
- Run：47402338325
- 結果：completed / success
- [查看 GitHub Actions](https://github.com/kevin781130-netizen/GAME-TEST-LAB/actions/runs/47402338325)

### GitHub Pages

- Workflow：pages build and deployment
- Run：47402336443
- 結果：completed / success
- [查看 GitHub Actions](https://github.com/kevin781130-netizen/GAME-TEST-LAB/actions/runs/47402336443)

### 28 項 QA 覆蓋

1. 素材載入與 WebGL 啟動
2. 三張透明敵軍 WebP 解碼
3. 敵軍導航圖與平台視線
4. 戰鬥構圖與道路遮擋
5. 場景材質與有界限環境效果
6. 鍵盤移動與跳躍
7. 蹲下與翻滾
8. 鍵盤射擊
9. 雙手握槍與瞄準對齊
10. 軀幹與頭部方向瞄準
11. 戰鬥回饋與減少動態效果
12. 近戰與受擊動作
13. 敵軍 Alpha 腳底與攻擊姿勢
14. 戰車接地、移動與鍵盤操作
15. 單向平台垂直移動
16. 可破壞物、爆炸連鎖、手榴彈與彈藥掉落
17. 敵軍由地面追上高台
18. 敵軍跨平台跳躍
19. 敵軍從高台落下
20. 敵軍高低差射擊
21. 視線被阻擋時敵軍改走路徑
22. 三波敵軍情境
23. Boss 入口鏡頭構圖
24. 裝甲 Boss 目標辨識
25. Boss 三階段與通關
26. 重試與第二名主角
27. 失敗流程與多次重試資源限制
28. 無未捕捉瀏覽器錯誤或素材錯誤

## 6. 目前分支注意事項

feat/art-24-enemy-navigation-20261204 與 main 已分歧；比較結果為該分支 ahead 8、behind 29。main 已包含 V0.22 敵軍導航發佈版本，不應直接合併這條舊分支。若日後需要取回其中程式，應逐檔審計後再 cherry-pick。

## 7. 驗收聲明

- 最新 ART-32 Browser CI：PASS。
- 最新 ART-32 Pages deployment：PASS。
- 完整人工實機遊玩驗收：尚無紀錄。
- 正式產品核准：尚未核准。
