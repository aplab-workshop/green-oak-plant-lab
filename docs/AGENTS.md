# AGENTS.md — คู่มือสำหรับ AI ที่มาทำงานต่อ

ไฟล์นี้สำหรับ AI coding assistant ทุกตัว (Claude, Codex, Cursor, Copilot, Gemini ฯลฯ) **อ่านไฟล์นี้ให้จบก่อนแก้โค้ด**

## 1. โปรเจกต์คืออะไร

Green Oak Virtual Plant Lab คือห้องแล็บเสมือนสำหรับให้นักเรียนฝึกเขียน Ladder บน PLC Mitsubishi FX5U เพื่อควบคุมระบบปลูกผักสลัด Green Oak แบบ DWC ระบบประกอบด้วย Simulation บน Server, PLC Gateway (ตอนนี้ยังเป็น Mock) และ 3D Dashboard

## 2. อ่านเอกสารตามลำดับนี้

1. `docs/PHASES.md` — สถานะปัจจุบันและงานถัดไป (**เริ่มที่นี่**)
2. `docs/SPEC.md` — ข้อกำหนด (FR-xx, NFR-xx) และ Acceptance Criteria (AC-xx)
3. `docs/ARCHITECTURE.md` — โครงสร้าง, สมการ Simulation, และ Implementation Notes ของแต่ละ Phase
4. `docs/DEVICE-MAP.md` — PLC Address (D100–D112, D120, M100–M105, D200) และกฎการเขียน/อ่าน
5. `README.md` — วิธีติดตั้งและรัน

## 3. สถานะ (อัปเดตล่าสุด 2026-10-18)

- **Milestone 1 เสร็จแล้ว** (git tag `m1`) — P0–P7 ผ่านครบ, เทสต์ 100/100
- **Milestone 2 Plant Behavior Engine:** **P8–P15 และส่วนต่อ P16–P21 เสร็จ (tests 181/181 + typecheck + build ผ่าน)**; P21 เพิ่มด่าน L1–L4 (`sim-core/src/levels.ts`), Mission/เวลาจำกัด/ดาว/งบไฟ, ผู้ช่วยฟาร์ม (`server/src/lab/farmHelper.ts`) และ `selectLevel` (SPEC § 4.6); ออกแบบเกม v2 อยู่ใน `docs/GAME-DESIGN.md`, คู่มือผู้เล่น `docs/GAME-GUIDE.md`; P20 เพิ่ม Game flow `ready → playing → won | lost`, คำสั่ง startGame/harvest, Harvest Bonus, testRun เมื่อใช้ Auto และ Speed 1440x/3600x (SPEC § 4.5); ถัดไป P22 Dose/pH Down (M106) → P23 Events → P24 UI → P25 Plant Feedback (แผนใน PHASES); P19 จัดแผงรอบฉากแบบเปิดพร้อมกัน/ขยายได้ ปรับ Humidifier เป็นหมอกและชุดเติมน้ำ/Air Pump/Power Meter; P18 ปรับพัดลมกรอบดำ/ใบโค้งและลูกศรตาม M100 พร้อมแก้การสลับ Low ขณะเลือกอุปกรณ์; P17 เปลี่ยน Dashboard เป็น HUD ย่อ/ขยาย เพิ่ม Care Score/Best และ Game Over เมื่อตายครบ; หยุดให้ผู้ใช้ตรวจรับก่อนงานถัดไปและก่อน tag `m2`; ยังไม่เริ่ม M3
- คะแนนอยู่ใน `sim-core/src/careGame.ts`; ตายเมื่อ Damage = 1 ไม่ฟื้น/ไม่ดูดน้ำ/ไม่โต; Best แยก Lab/Scenario อยู่ใน Memory ของ LabSession เท่านั้น (SPEC § 4.4)
- คู่มือทดลอง/หลักฐานอยู่ที่ `docs/M2-ACCEPTANCE.md`; โหมดห้องเรียนตรวจผ่าน IP LAN บนเครื่อง Server แล้ว ยังไม่ได้ตรวจเครื่องนักเรียนอีกเครื่องหรือ PLC จริง
- P10 แก้ pH drift เป็น Empirical equilibrium แล้ว (ARCHITECTURE § 11.3/11.8); ยังไม่ใช่ Model เคมีที่ปรับเทียบกับข้อมูลจริง

## 4. วิธีทำงานที่เจ้าของโปรเจกต์ต้องการ (สำคัญ)

- **ทำทีละ Phase** ห้ามทำหลายอย่างพร้อมกัน แต่ละ Phase ต้องมีเกณฑ์ผ่านที่ทดสอบได้
- **ก่อนเริ่ม Milestone ใหม่:** วางแผนแตก Phase ลง `docs/PHASES.md` ก่อน ให้ผู้ใช้อนุมัติแล้วค่อยเขียนโค้ด
- **จบแต่ละ Phase:** `npm test` และ `npm run typecheck` ต้องผ่าน → อัปเดต docs (Checklist ใน PHASES, AC ใน SPEC, Implementation Notes ใน ARCHITECTURE) → `git commit` ด้วยข้อความ `phase(Px): ...` → **หยุดให้ผู้ใช้ตรวจ** ก่อนเริ่ม Phase ถัดไป
- **ถ้าต้องเปลี่ยนพฤติกรรมของระบบ:** แก้ Spec ก่อน แล้วค่อยแก้โค้ด
- **ภาษา:** อธิบายเป็นภาษาไทย ศัพท์เทคนิคใช้ภาษาอังกฤษ (ทั้งใน UI, เอกสาร และคอมเมนต์)
- เอกสารเป็น Markdown (ผู้ใช้เปิดด้วย Obsidian)
- **Priority:** Functional Simulation > Correct Data Flow > Educational Value > 3D Visual Quality

## 5. กฎของโค้ด (ห้ามละเมิด)

- `packages/sim-core` ต้องเป็น Pure TypeScript: ห้าม import React, Three.js หรือ Node I/O และห้ามใช้ `Date.now()` (NFR-03)
- การคำนวณพืชอยู่ใน `sim-core` เท่านั้น ส่วนฝั่ง Web แค่แปลง State เป็นภาพ (`apps/web/src/scene/plantVisuals.ts`)
- PLC Gateway **เขียนได้เฉพาะ** D100–D112 และ D120 และ**ห้ามเขียน M Device เด็ดขาด** (FR-31, มี guard + test)
- ภาพ 3D ต้องขับด้วยข้อมูลจาก Server เท่านั้น ห้ามมี Animation ที่เล่นเองโดยไม่ขึ้นกับ Simulation
- พารามิเตอร์ของ Model อยู่ที่ `packages/sim-core/src/config/defaultConfig.ts` พร้อมหน่วยและคำอธิบาย
- Zustand selector ห้ามคืน object/array ใหม่ทุกครั้ง (เช่น `?? []`) เพราะทำให้ React render วนไม่รู้จบ
- ไม่มี Placeholder ที่กดแล้วไม่ทำงาน (FR-55)
- TypeScript strict และใช้ Vitest

## 6. คำสั่งที่ใช้บ่อย

| คำสั่ง | ใช้ทำ |
|---|---|
| `npm install` | ติดตั้ง (Node.js ≥ 20) |
| `npm run dev` | รันพัฒนา → http://localhost:5173 |
| `npm test` | เทสต์ทั้งหมด |
| `npm run typecheck` | ตรวจ TypeScript |
| `npm run serve` | Build + รันโหมดห้องเรียน (LAN) |

## 7. แผนที่โค้ด

| ที่อยู่ | หน้าที่ |
|---|---|
| `packages/shared` | Type, Device map, Protocol (zod) ที่ Server/Web ใช้ร่วมกัน |
| `packages/sim-core` | Clock, Environment, Plant, Sensors, `Simulation` |
| `apps/server/src/lab` | `LabSession` (วงจร Sim ↔ PLC, Fail-safe), `LabManager` |
| `apps/server/src/plc` | `PlcAdapter` interface, `MockPlcAdapter` — M3 จะเพิ่ม `slmp/` |
| `apps/server/src/api` | REST + WebSocket |
| `apps/web/src/dashboard` | แผงต่าง ๆ ของ Student Dashboard |
| `apps/web/src/scene` | ฉาก 3D (R3F) |

## 8. ส่งต่องานระหว่าง AI

- ก่อนเลิกงานทุกครั้ง: commit งานที่เสร็จ และอัปเดต `docs/PHASES.md` (และหัวข้อ "สถานะ" ในไฟล์นี้) ให้ AI ตัวถัดไปรู้ว่าทำถึงไหน
- งานที่ทำค้างไว้ ให้จดใน `docs/PHASES.md` ใต้ Phase นั้นว่าเหลืออะไร
- อย่า commit `.env`, `node_modules`, `dist`

### สถานะเพิ่มเติม 2026-10-18 — P26
- ตามคำสั่งผู้ใช้ ปรับ Green Oak/แสง/วัสดุปลูก และ HUD เรียบง่ายก่อน P22–P25; tests 186/186 + typecheck/build ผ่าน และ Browser High/Low/Selection ตรวจแล้ว
- P26 รอผู้ใช้ตรวจรับ; P22–P25 ยังไม่เริ่มต่อ ไม่ tag m2; preview ล่าสุด http://127.0.0.1:3307/?lab=lab01
- AGENTS.md ของ repo อยู่ใน docs/AGENTS.md

### สถานะเพิ่มเติม — P27 Flow Sensor
- ปรับ Flow Sensor ตามภาพผู้ใช้: ฝาดำแปดเหลี่ยม, ข้อต่อสองข้าง, คอและสกรู; ท่อเข้าแกนซ้าย/ออกขวา
- tests 186/186 + typecheck/build ผ่าน; Browser คลิก D107 ผ่าน ไม่มี Console error; รอผู้ใช้ตรวจรับรูปลักษณ์ที่พอร์ต 3307

### สถานะเพิ่มเติม 2026-10-19 — P22 Dose Actuators + pH Down
- เสร็จและ commit แล้ว: คำสั่ง `dose` นับเวลาจำลอง (SPEC § 4.7), pH Down M106 ครบทุกชั้น, ผู้ช่วยฟาร์มสั่งปุ๋ย/pH Down เป็นโดส (แก้ EC พุ่งที่ 3600x); tests 206/206 + typecheck/build ผ่าน
- `CLAUDE.md` ชี้มาที่ไฟล์นี้แล้ว (`@docs/AGENTS.md`); เทสต์ยาวต้องใส่ timeout เอง (ดูตัวอย่าง 30000 ใน lab.test.ts)
- ถัดไป P23 Events & Challenge — รอผู้ใช้ตรวจรับ P22 ก่อน; ยังไม่ tag m2

### สถานะเพิ่มเติม 2026-10-19 — P23 Events & Challenge
- เสร็จและ commit แล้ว: เหตุการณ์ 5 ชนิด (SPEC § 4.8), ตาราง Deterministic ตาม Seed + ด่าน, Auto-pause, ซ่อมถัง; L3 ขยายเป็น 10 วัน; tests 229/229 + typecheck/build ผ่าน
- ตรวจ UI ด้วย Server ทดสอบแยก (สคริปต์อยู่นอก repo) เพราะ L3/L4 ล็อกจนกว่าจะชนะด่านก่อนหน้า — ถ้าต้องตรวจอีก ให้ปลดล็อกผ่าน fixture ไม่ใช่แก้โค้ด
- `docs/GAME-GUIDE.md` มีการจัดรูปตาราง (จาก Obsidian ของผู้ใช้) ค้างไม่ได้ commit — อย่า revert
- ผู้ใช้ตรวจรับ P23 แล้ว (2026-10-19); ถัดไป P24 Simple Game UI; ยังไม่ tag m2

### สถานะเพิ่มเติม 2026-10-19 — P24 Simple Game UI
- เสร็จและ commit แล้ว: หน้าจอเกม 5 ส่วนสำหรับโหมดด่าน (`apps/web/src/game/`), ลิ้นชัก 🔬, เลือกด่าน, ผ่านด่าน; Free Play ยังใช้ Layout เดิม; tests 240/240 + typecheck/build ผ่าน
- แก้ UI โหมดด่านที่ `game/`; แก้ Free Play ที่ส่วนเดิมใน `App.tsx` และ `dashboard/`
- ถัดไป P25 Plant Feedback — รอผู้ใช้ตรวจรับ P24 ก่อน; ยังไม่ tag m2

### สถานะเพิ่มเติม 2026-10-20 — P24b
- ผู้ใช้ตรวจ P24 แล้วชอบ Layout เดิม: ทุกโหมดกลับไปใช้ Layout P19; เก็บการ์ดเลือกด่าน 🗺️, ข้อความผู้ช่วย 💬 เหนือ Dock, หน้าผ่านด่าน; ลบหน้าจอ 5 ส่วน/ลิ้นชัก 🔬; tests 236/236 + typecheck/build ผ่าน
- อย่าแยก Layout โหมดด่านอีกโดยไม่ถามผู้ใช้; ถัดไป P25 Plant Feedback — รอผู้ใช้ตรวจรับ P24b ก่อน; ยังไม่ tag m2
- ตรวจ UI ใน Browser อย่าเลือกด่านใน Lab ที่ผู้ใช้เล่นค้าง (selectLevel รีเซ็ตรอบ); dev server ใช้ ?lab= เลือก Lab

### สถานะเพิ่มเติม 2026-10-20 — P25 Plant Feedback
- เสร็จและ commit แล้ว: Mood/สาเหตุ/"+g"/ฉลองเปลี่ยนระยะเหนือผัก (SPEC § 4.10), กฎใน `packages/shared/src/plantFeedback.ts`, ข้อมูลใหม่ใน `PlantState`; tests 247/247 + typecheck/build ผ่าน
- ป้าย 3D ใช้ DOM overlay (`scene/PlantBadge.tsx`) — **อย่าใช้ drei `Html` กับป้ายจำนวนมาก** (React root ต่อป้ายทำให้ Error ใน React 19 dev)
- Dev server มี Lab เดียว (lab01) — ทดสอบแล้วรอบ L1 ของ lab01 เดินไปถึงวัน 18; Browser pane ต้องแสดงอยู่ (ซ่อนแล้ว rAF หยุด ป้ายไม่อัปเดต)
- Garden Game v2 (P21–P25) ครบ — รอผู้ใช้ตรวจรับ P25 และตัดสินใจ tag `m2`; ยังไม่เริ่ม M3

### สถานะเพิ่มเติม 2026-10-20 — P28 Stamina panel
- ผู้ใช้ลองด่าน 1 แล้วสั่งปรับเงื่อนไขเกมก่อน M3 (แผน P28–P30 ใน PHASES); P28 เสร็จและ commit: แผงต้นผักเป็นแถบ Stamina + แก้ต้น Damage 100% ไม่แสดงว่าตาย; tests 251/251 + typecheck/build ผ่าน
- ถัดไป P29 น้ำล้นเสียคะแนน → P30 LED นานเกินเกิด Stress — รอผู้ใช้ตรวจรับ P28 ก่อน; ยังไม่ tag m2

### สถานะเพิ่มเติม 2026-10-20 — P28b
- ผู้ใช้ไม่ชอบแถบ Stamina (P28) → แผงต้นผักกลับเป็นแบบ P25; คงแก้ Bug ต้นตาย (`isPlantDead` ใน shared); tests 248/248 + typecheck/build ผ่าน
- อย่าเปลี่ยนหน้าตาแผงต้นผักอีกโดยไม่ถามผู้ใช้; ถัดไป P29 น้ำล้นเสียคะแนน → P30 LED นานเกิน — รอผู้ใช้สั่ง; ยังไม่ tag m2

### สถานะเพิ่มเติม 2026-10-20 — P29 น้ำล้นเสียคะแนน
- เสร็จและ commit แล้ว: น้ำล้นขณะเล่นหัก 10 คะแนน/L (สูงสุด 300) แสดงลิตร/kWh/คะแนนที่เสีย ยังชนะได้ (SPEC § 4.12); tests 252/252 + typecheck/build ผ่าน
- ถัดไป P30 LED นานเกินเกิด Stress — รอผู้ใช้ตรวจรับ P29 ก่อน; ยังไม่ tag m2

### สถานะเพิ่มเติม 2026-10-20 — P30 LED นานเกิน
- เสร็จและ commit แล้ว: Photoperiod stress จาก `lightLoadH` (SPEC § 4.13) — เปิดไฟต่อเนื่องเกิน 18 ชม. โตช้า ไม่ตาย, ปิด/หรี่ไฟฟื้น; tests 256/256 + typecheck/build ผ่าน
- เทสต์ที่ต้องเปิดไฟต่อเนื่องเพื่อทดสอบกลไกอื่นให้ตั้ง `light.photoperiodMaxStress: 0`
- ปรับเงื่อนไขเกม P28–P30 ครบ — รอผู้ใช้ตรวจรับ P30 และตัดสินใจ tag `m2` / เริ่ม M3

### สถานะเพิ่มเติม 2026-10-20 — P31 Level Watch HUD
- เสร็จและ commit แล้ว: แถบ "สิ่งที่ต้องดูของด่าน" (เป้า/น้ำหนัก/เวลาเหลือ + หน้าปัดตามอุปกรณ์ของด่าน, SPEC § 4.14); tests 260/260 + typecheck/build ผ่าน
- บน Windows อย่าตั้งชื่อไฟล์ต่างกันแค่ตัวพิมพ์ใหญ่/เล็กในโฟลเดอร์เดียวกัน (Vite cache ค้าง ต้องรีสตาร์ท)
- รอผู้ใช้ตรวจรับ P30/P31 และตัดสินใจ tag `m2` / เริ่ม M3

### สถานะเพิ่มเติม 2026-10-20 — P32 เหตุผลอุปกรณ์
- ผู้ใช้สั่งปรับเกมให้เห็น "ปัญหา → อุปกรณ์ → ผลดี/ผลข้างเคียง" (แผน P32–P34 ใน PHASES); P32 เสร็จและ commit: ตาราง SPEC § 4.15 + Scenario tests 12 ข้อ ยืนยัน Model เดิมตรงครบ ไม่แก้ Model; tests 272/272
- ถัดไป P33 VPD/Air stress สำหรับ Humidifier → P34 คู่มือ/ผู้ช่วย — รอผู้ใช้ตรวจรับ P32; `docs/GAME-GUIDE.md` ต้องถามผู้ใช้ก่อน commit (มีการจัดรูปของผู้ใช้ค้าง)

### สถานะเพิ่มเติม 2026-10-20 — P33 Air (VPD) stress
- เสร็จและ commit แล้ว: `dryAirStress`/`humidAirStress` (SPEC § 4.16) ลด Growth อย่างเดียว ฟื้นได้ ไม่หักซ้ำกับน้ำ/ธาตุอาหาร; UI แห้ง/เหมาะสม/ชื้นจัด; tests 282/282 + typecheck/build ผ่าน
- ถัดไป P34 คู่มือ/ผู้ช่วย/ข้อมูลอุปกรณ์ — รอผู้ใช้ตรวจรับ P33; ต้องถามก่อน commit `docs/GAME-GUIDE.md` (มีการจัดรูปของผู้ใช้ค้าง)

### สถานะเพิ่มเติม 2026-10-20 — P34 คู่มือ/ผู้ช่วย
- เสร็จและ commit แล้ว: เหตุผลอุปกรณ์ (ปัญหา/ผลดี/ระวัง) แหล่งเดียวใน `dashboard/deviceRationale.ts` ใช้ในการ์ดอุปกรณ์และแท็บคู่มือ "อุปกรณ์ทำอะไร"; คู่มือ/ผู้ช่วย/GAME-GUIDE ตรงกับ P29–P33; tests 285/285
- `docs/GAME-GUIDE.md` commit แล้ว (รวมการจัดรูปของผู้ใช้ตามที่อนุญาต) — ไม่มีไฟล์ค้างแล้ว
- P32–P34 ครบ — รอผู้ใช้ตรวจรับ และตัดสินใจ tag `m2` / เริ่ม M3

### สถานะเพิ่มเติม 2026-10-20 — P35 แถบ Growth
- เสร็จและ commit แล้ว: แถบ Growth 0–100 % สู่เก็บเกี่ยว + อัตราโต/คำ 4 ระดับ + ป้ายลอยตามชั่วโมงจำลอง (SPEC § 4.18); `harvestProgress`, `growthGPerH`, `growthEfficiency` จาก Server; tests 289/289
- รอผู้ใช้ตรวจรับ P32–P35 และตัดสินใจ tag `m2` / เริ่ม M3

### สถานะเพิ่มเติม 2026-10-20 — P36 แสงแดด
- ผู้ใช้สั่งวางระบบด่านใหม่ (แผน P36–P37 ใน PHASES): P36 เสร็จและ commit — แดดทุกด่าน PPFD = แดด + LED (SPEC § 4.19), สูตรเติมไฟ ~300, Ladder Auto ปรับตาม D102; tests 293/293
- เทสต์กลไกที่ต้องการ "LED ปิด = มืด" ให้ใช้ `noSunConfig()`/`flatRoomConfig()` จาก `packages/sim-core/test/helpers.ts`
- ถัดไป P37 ด่าน 1 ใหม่ (Refill + LED, ที่เหลือปิดสนิท, เริ่มน้ำ 0 %, น้ำรั่วหยุดเอง) — รอผู้ใช้ตรวจรับ P36

### สถานะเพิ่มเติม 2026-10-20 — P37 ด่าน 1 ใหม่
- เสร็จและ commit แล้ว: ด่าน 1 คุม Refill + LED, อุปกรณ์อื่นปิดสนิท, เริ่มน้ำ 0 %, รั่ว 2–3 ครั้งหยุดเอง (ซ่อมไม่ได้), 10 วัน (SPEC § 4.20); Auto-pause ข้ามค่าที่แดงตอนเริ่มและหยุดเฉพาะค่าที่ผู้เล่นแก้ได้; tests 297/297
- ผู้ใช้จะวางระบบด่าน 2–4 ทีละด่านต่อ — รอผู้ใช้ตรวจรับ P37 และบอกกติกาด่าน 2

### สถานะเพิ่มเติม 2026-10-20 — P38 ปัจจัยที่ไม่นับต่อด่าน
- เสร็จและ commit แล้ว: `ignoredFactors` ต่อด่าน (SPEC § 4.21) — ด่าน 1 อุณหภูมิ/อากาศ/EC-pH ไม่มีผลต่อผัก (เหลือน้ำกับแสง), ด่าน 1 = 6 วัน; tests 300/300
- หลักการผู้ใช้: **ปัจจัยที่ผู้เล่นคุมไม่ได้ในด่านนั้นต้องไม่มีผลต่อผัก** — ตอนออกแบบด่าน 2–4 ให้ถามผู้ใช้ว่าด่านไหนนับปัจจัยใด
- รอผู้ใช้ตรวจรับ P38 และบอกกติกาด่าน 2

### สถานะเพิ่มเติม 2026-10-21 — P39 ด่าน 1 สั้น + เก็บเกี่ยวอัตโนมัติ
- เสร็จและ commit แล้ว: ด่าน 1 เป้า 6.8 g ใน 3 วัน; ทุกด่านถึงเป้าแล้วเก็บเกี่ยวอัตโนมัติ จบรอบนับคะแนนทันที (SPEC § 4.22); tests 300/300
- รอผู้ใช้ตรวจรับ P39 และบอกกติกาด่าน 2

### สถานะเพิ่มเติม 2026-10-21 — P40 ปุ่ม Speed
- เสร็จและ commit แล้ว: แถบ Speed แสดง 1x / 144x / 1440x (ทดสอบ) (SPEC § 4.23); Server ยังรับ 60/360/3600 สำหรับเทสต์; tests 300/300
- รอผู้ใช้ตรวจรับ P39–P40 และบอกกติกาด่าน 2

### สถานะเพิ่มเติม 2026-10-21 — P41 Mascot ทำถังรั่ว
- เสร็จและ commit แล้ว: ด่าน 1 ถังรั่วแบบ surprise ไม่เตือน — Mascot AP LAB วิ่งมาเตะถัง (`scene/Mascot.tsx`, Snapshot `mascot.progress`) แล้วค่อยขึ้นการ์ด/Auto-pause; ตารางรั่ววันแรก 1×3 ชม., วันที่สอง 3×2–3 ชม. (SPEC § 4.24); tests 302/302
- ต้นฉบับรูปอยู่ `AP_LAB_Mascot/` (ไม่ commit); Sprite ที่ใช้อยู่ `apps/web/public/mascot/`
- รอผู้ใช้ตรวจรับ P41 และบอกกติกาด่าน 2

### สถานะเพิ่มเติม 2026-10-21 — P42 ด่าน 1 ที่ 720x
- เสร็จและ commit แล้ว: ด่าน 1 เล่นปกติ 720x (ปุ่ม Speed ตาม `LevelInfo.playSpeed`), ปั๊มเติมน้ำ/โดส/Mascot ปรับผ่าน `LevelDef.cfg`; ไม่หยุดเกมตอนรั่ว หยุดเมื่อน้ำ < 65 % (`waterPausePct`) (SPEC § 4.25); tests 305/305
- ค่า Config เฉพาะด่านใส่ที่ `LevelDef.cfg` (อย่าแก้ `defaultConfig` เพื่อด่านเดียว); ด่าน 2–4 ยัง 144x — รอผู้ใช้ตรวจรับ P42 และบอกกติกาด่าน 2

### สถานะเพิ่มเติม 2026-10-21 — P43 ปรับด่าน 1 (5 ข้อ)
- เสร็จและ commit แล้ว: การ์ดอุปกรณ์ย้ายมุมซ้ายล่าง, น้ำ < 65 % เป็นแถบแจ้งเตือนไม่หยุดเกม (`waterAlert`), LED Slider 0–100, รั่ว 3 L/h วันละ 4 ครั้ง, ด่าน 1 = 5 วัน เป้า 8.8 g (SPEC § 4.26); tests 305/305
- รอผู้ใช้ตรวจรับ P43 และบอกกติกาด่าน 2

### สถานะเพิ่มเติม 2026-10-22 — P44 ด่าน 2 ใหม่
- ผู้ใช้ทดสอบด่าน 1 เสร็จ; P44 เสร็จและ commit: ด่าน 2 ใช้ของด่าน 1 (lockedMode off, 720x, Mascot รั่ววันละ 2, แจ้งเตือนไม่หยุดเกม) นับ น้ำ+แสง+EC (`PlantFactor 'ph'` ไม่นับ), เริ่ม EC 0.6, 5 วัน เป้า 24 g (SPEC § 4.27); tests 309/309
- lab01 ตั้งไว้ที่ด่าน 2 พร้อมเล่น — รอผู้ใช้ทดสอบด่าน 2; ด่าน 3–4 ยังเป็นแบบเดิม (144x, ผู้ช่วยฟาร์ม)

### สถานะเพิ่มเติม 2026-10-22 — P45 ผักหลับ/เหนื่อย
- เสร็จและ commit แล้ว: กลางคืน (22:00–06:00) ผักหลับ 😴 และโดนแสงเป็น 🥵 — ภาพอย่างเดียว (SPEC § 4.28, `plantMood(p, dead, minuteOfDay)`); tests 310/310
- แก้ `packages/shared` แล้ว Dev server รีสตาร์ท ทำให้ Lab กลับด่าน 1 — รอผู้ใช้ทดสอบด่าน 2 ต่อ

### สถานะเพิ่มเติม 2026-10-22 — P46 ด่าน 3 ใหม่
- ผู้ใช้เล่นด่าน 2 ผ่าน; P46 เสร็จและ commit: ด่าน 3 แบบด่าน 1–2 — Mascot พา 🔥 คลื่นความร้อน/🌵 อากาศแห้งมา (ไม่เตือน) + รั่ววันละ 1, แถบเตือนอุณหภูมิ/อากาศ (`RANGE_ALERTS`), นับทุกอย่างยกเว้น pH, 5 วัน เป้า 40 g (SPEC § 4.29); tests 312/312
- ตารางเหตุการณ์ใช้ `ChallengeSpec.days` (มี `kind`) — ด่าน 4 ยังเป็นแบบเดิม (144x, เตือน 6 ชม., หยุดเกม)
- (เลิกใช้หลัง P47) เดิมต้องเล่นด่านก่อนหน้าด้วยสคริปต์เพื่อปลดล็อกหลัง Dev server รีสตาร์ท
- lab01 ตั้งไว้ที่ด่าน 3 พร้อมเล่น — รอผู้ใช้ทดสอบด่าน 3

### สถานะเพิ่มเติม 2026-10-22 — P47 ปลดล็อกทุกด่าน (Dev)
- เสร็จและ commit แล้ว: `npm run dev` ปลดล็อกทุกด่านอัตโนมัติ (`UNLOCK_ALL_LEVELS`, ค่าเริ่มตาม `npm_lifecycle_event`), โหมดห้องเรียนล็อกตามเดิม; ป้าย "🔓 โหมดผู้พัฒนา" ในหน้าเลือกด่าน (SPEC § 4.30); tests 314/314
- ไม่ต้องเล่นด่านก่อนหน้าด้วยสคริปต์อีก — เลือกด่านได้เลย; lab01 ตั้งไว้ที่ด่าน 3 พร้อมเล่น รอผู้ใช้ทดสอบด่าน 3

### สถานะเพิ่มเติม 2026-10-23 — P48 พัดลม D201 / ปุ๋ย A+B / Mascot ปิดไฟ
- เสร็จและ commit แล้ว: **พัดลมย้ายจาก M100 เป็น D201 (0–100 %)** + Cooling pad 9 °C คุมอากาศได้ทุกสถานการณ์, สวิตช์ปุ๋ย A+B เดียว, Mascot ปิด Power Meter ไฟดับ 1–2 ชม. (ด่าน 2/3/4 = 2/4/8 ครั้ง), ด่าน 3 เป้า 44 g (SPEC § 4.31); tests 326/326
- Ladder ของนักเรียนต้องเขียน D201 แทน M100 (DEVICE-MAP อัปเดตแล้ว) — lab01 ตั้งไว้ที่ด่าน 3 พร้อมเล่น รอผู้ใช้ทดสอบ

### สถานะเพิ่มเติม 2026-10-23 — P49 พัดลมทำให้แห้ง
- เสร็จและ commit แล้ว: พัดลมดึงความชื้นออก (`fanDryingPct` 15 %) RH ลดตามความเร็ว, หมอก 30 % / พัดลมลดผลหมอก 0.3, ร้อน + แห้งต้องใช้พัดลมคู่หมอก (SPEC § 4.32); ด่าน 3 คงเป้า 44 g; tests 334/334
- lab01 ด่าน 3 พร้อมเล่น — รอผู้ใช้ทดสอบ

### สถานะเพิ่มเติม 2026-10-25 — P50 Demo ในเบราว์เซอร์
- เสร็จและ commit แล้ว: `npm run build:demo` → `apps/web/dist-demo` เล่นได้โดยไม่มี Server (LabManager เดิมรันในเบราว์เซอร์, `demo/localServer.ts`), ปลดล็อกทุกด่าน (SPEC § 4.33); tests 337/337
- (P51) ย้ายไป GitHub Pages แล้ว — Artifact claude.ai ถูกลบ

### สถานะเพิ่มเติม 2026-10-25 — P51 GitHub + Pages
- Repo public: https://github.com/aplab-workshop/green-oak-plant-lab (remote `origin`, branch `main`) — **push main = Demo อัปเดตอัตโนมัติ** ที่ https://aplab-workshop.github.io/green-oak-plant-lab/ ผ่าน `.github/workflows/pages.yml`
- push ต้องได้รับอนุญาตจากผู้ใช้ทุกครั้ง (สาธารณะ); อย่า commit `AP_LAB_Mascot/` และ `.obsidian/graph.json`

### สถานะเพิ่มเติม 2026-11-04 — แผนต้นแบบจริง (Hardware)
- ผู้ใช้อนุมัติแผนต้นแบบจริง H1–H7 (PHASES) และรายละเอียดใน `docs/HARDWARE.md`: ESP32-S3 + W5500 เป็น Modbus TCP Master, FX5U เป็น Slave, Address เดิมของ DEVICE-MAP + D121 (MCU Status) / D202 (PLC Heartbeat) (DEVICE-MAP § 8 — ยังไม่มีใน Sim/`deviceMap.ts`)
- ต้นแบบจริงใช้พัดลมอย่างเดียว ไม่มี Cooling pad; Sim ยังเย็นกว่าห้อง 9 °C ไว้ตามที่ผู้ใช้สั่งคงไว้; Dashboard ต่อต้นแบบตัดสินใจทีหลังสุด
- ก่อนเริ่ม H1 ต้องถามผู้ใช้: เก็บ firmware/KiCad ใน repo นี้ (Public) หรือแยก, M3 เดิม (SLMP) ยังทำหรือไม่
- อุปกรณ์จริง (HARDWARE § 1): 5-in-1 RS485 (pH/EC/Water Temp, K=1.0) + PAR RS-485 + QDY30A Level (addr 3, กลับมาใช้แทน XKC-Y25 เมื่อ 2026-11-10) บนบัส A, PZEM-004T ต่อ UART; ผัง Canvas `docs/HARDWARE-FLOW.canvas` ใช้รูปใน `image/` และ `Pasted image *.png` ที่ root — **อย่า commit `image/` และ `Pasted image *.png`** (รูปสินค้าจากร้าน, repo Public)

### สถานะเพิ่มเติม 2026-11-10 — PCB Rev A (Schematic)
- ผู้ใช้อนุมัติแบบบอร์ดใน `hardware/GreenOak_PCB_RevA.canvas`; ผลตรวจ/การตัดสินใจทั้งหมดอยู่ใน `hardware/Design_Review.md` (AOD4184A บน PCB, RS485 module นอกบอร์ด, ≤ 100 × 100 mm, Water Level กลับเป็น QDY30A)
- Schematic สร้างด้วย `hardware/kicad/tools/gen_schematic.py` (แก้ตารางในสคริปต์แล้วรันใหม่) — ERC 0
- PCB 100 × 100 mm สร้างด้วยสคริปต์ใน `hardware/kicad/tools/` (ลำดับใน Design_Review § PCB) — DRC 0, Gerber `output/GreenOak_gerber_v1.0.zip`; v1.0 ผู้ใช้ตรวจผ่าน; **v1.1 (`GreenOak_gerber_v1.1.zip`) ใช้ Footprint วัดจริงจากไลบรารี Global `APLab` (Buck, ฐานฟิวส์ BLX-A)** — สร้างบอร์ดใหม่ด้วย `bash tools/route_all.sh`

### สถานะเพิ่มเติม 2026-11-24 — P52 หน้า Home
- เสร็จและ commit แล้ว (ยังไม่ push): หน้า Home / Main Menu Overlay บนฉาก 3D (Play, คู่มือการปลูก) — `app/HomeScreen.tsx` (SPEC § 4.35); tests 337/337
- push ขึ้น GitHub (= อัปเดต Pages) รอผู้ใช้อนุญาต
- P53 (2026-11-24): หน้า Home กล้องหมุน — **ยกเลิกใน P54** (กระตุก) ไม่มีข้อยกเว้นกฎ Animation แล้ว
- P54 (2026-11-24): หน้า Home ฉากนิ่ง + แสงกลางวัน + Mascot โบกมือ (`public/mascot/wave.png`) เด้งแบบ CSS (SPEC § 4.37); ยังไม่ push

### สถานะเพิ่มเติม 2026-11-24 — ร่างแผน Milestone W (บัญชีผู้เล่น)
- แผน W1–W7 ใน PHASES (แก้ 2026-11-24): Server ของเราขึ้น Cloud (ไม่ใช้ Supabase), ตรวจคะแนนแบบสมเหตุสมผล (ไม่ Replay), Login บังคับ, ตารางอันดับทุกคนเห็น, Log CSV แยกตามรหัสเชิญ ; D8 = Render (Server) + Neon (Postgres), D9 Log ไม่หมดอายุจนครูลบ — **รอผู้ใช้อนุมัติแผนก่อนเขียนโค้ด**

### สถานะเพิ่มเติม 2026-11-24 — W1 Account Database
- ผู้ใช้อนุมัติ Milestone W; W1 เสร็จและ commit (ยังไม่ push): `apps/server/src/accounts/` — PostgreSQL อย่างเดียว (PGlite ในเครื่อง/เทสต์ ↔ `pg` กับ Neon), Migration เลขเวอร์ชัน, `AccountStore` (สมัครใช้สิทธิ์รหัสเชิญแบบ atomic) (SPEC § 4.38); tests 347/347
- ยังไม่ต่อเข้า `app.ts` — ถัดไป W2 สมัคร/Login (บังคับก่อน Play) — รอผู้ใช้ตรวจรับ W1

### สถานะเพิ่มเติม 2026-11-24 — W2 สมัคร/Login
- เสร็จและ commit (ยังไม่ push): `/api/auth/register|login|me|config`, scrypt + Token HMAC (ผูก Password), จำกัดการลอง, หน้า Home ต้อง Login เมื่อระบบบัญชีเปิด (SPEC § 4.39); tests 358/358
- ระบบบัญชีเปิดเมื่อตั้ง `DATABASE_URL` เท่านั้น — Dev/ห้องเรียน/Demo ปัจจุบันเล่นได้เหมือนเดิม; ตอนนี้ยังสร้างรหัสเชิญได้แค่ผ่านโค้ด (W3 ทำ CLI ครู)
- ถัดไป W3 เครื่องมือครู — รอผู้ใช้ตรวจรับ W2

### สถานะเพิ่มเติม 2026-11-24 — W3 เครื่องมือครู
- เสร็จและ commit (ยังไม่ push): `npm run admin -- …` (invite create/list/close/open, player list/reset-password/delete, data delete --invite, stats) เรียก Admin API ด้วย `ADMIN_KEY` (SPEC § 4.40); tests 366/366
- ถัดไป W4 Log การเล่น (CSV) — รอผู้ใช้ตรวจรับ W3

### สถานะเพิ่มเติม 2026-11-24 — W4 Log การเล่น (CSV)
- เสร็จและ commit (ยังไม่ push): Web ส่ง Log รอบขึ้น Server เมื่อ Login (จบรอบ/ออกกลางคัน), ครูโหลด CSV ด้วย `npm run admin -- log export` (SPEC § 4.41); tests 372/372
- ถัดไป W5 ส่งคะแนน + ตรวจความสมเหตุสมผล — รอผู้ใช้ตรวจรับ W4

### สถานะเพิ่มเติม 2026-11-24 — W5 ส่งคะแนน + ตรวจความสมเหตุสมผล
- เสร็จและ commit (ยังไม่ push): จบรอบส่งผลพร้อม Log, Server ตรวจ 9 ข้อ (SPEC § 4.42) ไม่ผ่าน = เก็บแต่ไม่นับอันดับ, ครูดู `score list`; tests 388/388
- ถัดไป W6 ตารางอันดับ + คะแนนของฉัน — รอผู้ใช้ตรวจรับ W5

### สถานะเพิ่มเติม 2026-11-24 — W6 ตารางอันดับ
- เสร็จและ commit (ยังไม่ push): ตารางอันดับรายด่าน (ทุกคน/กลุ่มของฉัน, ไม่แสดงรหัสเชิญ), คะแนนของฉันบนการ์ดด่าน, หน้าผ่านด่านบอกผลบันทึก/อันดับ (SPEC § 4.43); tests 392/392
- ถัดไป W7 Deploy ขึ้น Cloud (Render + Neon) — ต้องให้ผู้ใช้สมัครบัญชีเอง และต้องได้รับอนุญาตก่อน push; รอผู้ใช้ตรวจรับ W6

### สถานะเพิ่มเติม 2026-11-24 — W7a เตรียม Deploy
- เสร็จและ commit (ยังไม่ push): CORS_ORIGINS/PORT/LAB_COUNT=0, `render.yaml`, Pages ส่ง `vars.ACCOUNTS_API_URL`, คู่มือ `docs/DEPLOY.md` (SPEC § 4.44); tests 395/395; จำลอง Pages ↔ Server ข้ามโดเมนในเครื่องผ่าน
- W7b ต้องให้ผู้ใช้: สมัคร Neon + Render, กรอก `DATABASE_URL`/`ADMIN_KEY` ใน Render, ตั้ง GitHub variable `ACCOUNTS_API_URL`, **อนุญาต push** (render.yaml ต้องอยู่บน GitHub ก่อน Render อ่านได้) — อย่าขอ/รับความลับในแชต

### สถานะเพิ่มเติม 2026-11-24 — W7b กำลังทำ + แผน W8
- Push แล้ว (906b253); Render `https://green-oak-accounts.onrender.com` ทำงาน (health ok, accounts enabled, CORS เฉพาะ Pages); GitHub variable `ACCOUNTS_API_URL` ตั้งแล้ว และหน้า Login บน Pages ขึ้นแล้ว
- เหลือ W7b: ผู้ใช้สร้าง `.env` + รหัสเชิญ → ทดสอบครบวงจร; คู่มือ DEPLOY ต้องเพิ่ม: ลบ `&channel_binding=require` จาก Neon, ปุ่ม Run workflow อยู่แถบฟ้าในแท็บ Actions
- W8 หน้าครูบนเว็บ (แผนใน PHASES) — ผู้ใช้สั่งเพิ่ม เริ่มหลัง W7b ผ่าน

### สถานะเพิ่มเติม 2026-11-24 — W7b ผ่าน (Milestone W ใช้งานจริงแล้ว)
- ครบวงจรบนเน็ตจริงผ่าน: รหัส `GO-EQ5X-2CVJ` (ทดสอบ, 5 คน), ผู้เล่น `test` ชนะ L1 1492 นับอันดับ, CSV 148 แถว; `.env` ของผู้ใช้อยู่ที่ root (อย่า commit/อย่าเปิดอ่าน — มี ADMIN_KEY) ใช้ `npm run -s admin -- …` ตรวจได้
- DEPLOY.md เพิ่มเรื่อง channel_binding / ปุ่ม Run workflow / ไฟล์ .env ว่าง
- ถัดไป W8 หน้าครูบนเว็บ — รอผู้ใช้สั่งเริ่ม; อย่า push โดยไม่ได้รับอนุญาต

### สถานะเพิ่มเติม 2026-11-24 — W8 หน้าครูบนเว็บ
- เสร็จและ commit (ยังไม่ push): `?admin` บนหน้าเว็บเดิม (Pages/ห้องเรียน) ใส่ ADMIN_KEY → แท็บ รหัสเชิญ/ผู้เล่น/คะแนน/Log CSV/ระบบ (SPEC § 4.45); Server CORS เพิ่ม PATCH/DELETE — **ต้อง push เพื่อให้ Render + Pages ได้ทั้งคู่**; tests 396/396

### สถานะเพิ่มเติม 2026-11-24 — W8b ลิงก์หน้าครู + แก้พอร์ต
- เสร็จและ commit: ลิงก์ "สำหรับครู" บนหน้า Home (แสดงเมื่อบัญชีเปิด) → `?admin` แท็บใหม่; **Server ไม่อ่าน `PORT` แล้ว** (เครื่องมือ Dev ตั้ง PORT=5173 ทำให้ Server ชน Vite) — Render ใช้ `SERVER_PORT=10000` ใน render.yaml; ต้อง push แล้วเช็กว่า Render Deploy ผ่าน (health ok)

### สถานะเพิ่มเติม 2026-11-24 — P55 ปุ่มหน้าแรก + ผู้ใช้ในหน้าเกม
- เสร็จและ commit: ปุ่ม 🏠 หน้าแรกในหน้าเกม (หยุดเวลาให้ถ้ากำลังเล่น) + ป้าย 👤 ID เมื่อ Login (SPEC § 4.46); tests 396/396

### สถานะเพิ่มเติม 2026-11-24 — P56 เล่นแบบ Guest
- เสร็จและ commit: ปุ่ม "เล่นโดยไม่ Login" — Guest ไม่ส่งอะไรขึ้น Server, ป้าย "ผู้เยี่ยมชม · ไม่บันทึก", รอบ Guest ไม่ถูกส่งแม้ Login กลางรอบ (SPEC § 4.47, D6 แก้แล้ว); tests 396/396

### สถานะเพิ่มเติม 2026-11-24 — P57 ปิด Free Play
- เสร็จและ commit: การ์ด Free Play กดไม่ได้ + "เร็ว ๆ นี้" (SPEC § 4.48) — ผู้ใช้ยังไม่เริ่มพัฒนา Free Play; อย่าเปิดคืนโดยไม่ถามผู้ใช้

### สถานะเพิ่มเติม 2026-12-25 — P58 หน้า Home ใหม่ (Milestone G)
- ทำใน Worktree `.claude/worktrees/game-feel` (Branch `worktree-game-feel`) ยังไม่รวมเข้า main/ไม่ push: ชุดสไตล์เกม `--game-*` + ฟอนต์ Mitr, Home ใหม่ (SPEC § 4.49); tests 400/400
- ผู้ใช้สั่ง: **หน้าตาในเกม (HUD) คงแบบเดิม** — ยกเลิก P62 อย่าเปลี่ยนสไตล์ HUD โดยไม่ถาม
- ถัดไป P59 Prologue → P60 Role Brief + เอาคู่มือออก → P61 แผนที่ด่าน — รอผู้ใช้ตรวจรับ P58

### สถานะเพิ่มเติม 2026-12-25 — P59 Prologue + P60 Role Brief
- เสร็จและ commit ใน Branch `worktree-game-feel` (ยังไม่รวมเข้า main/ไม่ push): Prologue 4 ประโยคครั้งแรก + ปุ่มเรื่องราว (SPEC § 4.50); การ์ดภารกิจแทน Briefing และ**ลบคู่มือในเกมแล้ว** (SPEC § 4.51); tests 407/407
- เพิ่มด่าน/แก้ด่าน → แก้ `game/briefText.ts` ด้วย (ห้ามมีตัวเลขในข้อความ); ทดสอบ Prologue ซ้ำให้ลบ localStorage `gol.prologue.v1`
- ถัดไป P61 แผนที่ด่าน + หน้าผ่านด่าน/แพ้ — รอผู้ใช้ตรวจรับ P59–P60

### สถานะเพิ่มเติม 2026-12-25 — P61 แผนที่ด่าน
- เสร็จและ commit ใน Branch `worktree-game-feel` (ยังไม่รวมเข้า main/ไม่ push): `game/LevelMap.tsx` แทนการ์ดเลือกด่าน (SPEC § 4.52); tests 409/409
- ผู้ใช้สั่ง**ไม่ทำหน้าชนะ/แพ้ใหม่** — คงแบบเดิม; เพิ่ม/แก้ด่านให้แก้ `speech`/`play` ใน `game/briefText.ts` ด้วย
- Milestone G ครบ (P58–P61) — รอผู้ใช้ตรวจรับและตัดสินใจรวมเข้า main

### สถานะเพิ่มเติม 2026-12-25 — รวม Milestone G เข้า main
- P58–P61 รวมเข้า `main` ในเครื่องแล้ว (fast-forward จาก `worktree-game-feel`); push แล้ว 2026-12-25 — เว็บจริงเป็น P61 (Pages deploy ผ่าน, Render health ok)
- เครื่องอื่นที่ดึงไปต้อง `npm install` (เพิ่ม `@fontsource/mitr`)

### สถานะเพิ่มเติม 2026-12-25 — P63 Home แบบเดิม
- ผู้ใช้ชอบหน้า Home แบบเดิม (ป้ายเขียว + Play) มากกว่าแบบ P58 → คืนแล้ว เพิ่มปุ่มด่าน/เรื่องราว (SPEC § 4.53); **อย่าเปลี่ยนหน้าตา Home หรือ HUD โดยไม่ถาม**; tests 408/408
- Prologue, การ์ดภารกิจ, แผนที่ด่าน คงสไตล์เกม (`.game-btn`)

### สถานะเพิ่มเติม 2026-12-25 — P64 EC ตอนถังว่าง
- เสร็จและ push แล้ว: น้ำ < 21 % แสดง EC เป็น "—" ทุกจุด (SPEC § 4.54) ไม่แตะ Model/คะแนน/D105; tests 413/413
- วิดีโอแนะนำเกม 9 ไฟล์อยู่ใน `video/` (ไม่ commit); อยู่บน YouTube แบบ Unlisted และฝังในเกมแล้วใน P65

### สถานะเพิ่มเติม 2026-12-25 — P65 วิดีโอในเกม
- เสร็จและ push แล้ว 2026-12-25 พร้อม P63–P64 (Pages deploy ผ่าน, เล่นวิดีโอบนเว็บจริงได้, Render health ok): วิดีโอ YouTube 9 ตอนในการ์ดภารกิจ/หน้าเรื่องราว/หน้า Home (SPEC § 4.55); tests 421/421
- เพิ่มปุ่ม "ดูวิธีเล่น" ในแผนที่ด่านแล้ว commit ไว้ ยังไม่ push; tests 422/422
- เปลี่ยนคลิป → แก้ `apps/web/src/game/videos.ts` ที่เดียว; เปลี่ยนหน้าตาเกมหรือกติกาด่านแล้ววิดีโอจะล้าสมัย ให้เตือนผู้ใช้
