---
title: Development Phases
updated: 2026-10-18
tags: [green-oak, roadmap]
---

# Development Phases

เกี่ยวข้อง: [SPEC.md](SPEC.md) · [ARCHITECTURE.md](ARCHITECTURE.md)

**กติกา**
- ทำทีละ Phase และ**หยุดให้ผู้ใช้ตรวจ**ก่อนเริ่ม Phase ถัดไปทุกครั้ง
- จบ Phase = เกณฑ์ผ่านครบ + `npm test` และ `npm run typecheck` ผ่าน + **git commit** (`phase(Px): …`)
- ถ้าระหว่างทำพบว่าต้องเปลี่ยน Spec ให้แก้เอกสารก่อนแล้วค่อยแก้โค้ด (Maintain)

---

## Milestone 1 — Functional 3D Virtual Plant

### P0 — Specification ✅
- [x] `docs/SPEC.md` ข้อกำหนด + Acceptance Criteria
- [x] `docs/ARCHITECTURE.md` โครงสร้าง, Runtime Loop, Simulation Model
- [x] `docs/DEVICE-MAP.md` Mapping + Access Rules + Fail-safe
- [x] `docs/PHASES.md` (ไฟล์นี้)
- [x] **ผู้ใช้อนุมัติ Spec** และรับ D111/D112/D120 (2026-10-16)

### P1 — Scaffold ✅
- [x] npm workspaces: `packages/shared`, `packages/sim-core`, `apps/server`, `apps/web`
- [x] TypeScript strict, Vitest, `.gitignore`, `.env.example`
- [x] Fastify `/api/health` + WebSocket heartbeat
- [x] Vite + React + Tailwind + R3F แสดงกล่อง 3D และสถานะ WS
- **ผ่านเมื่อ:** `npm run dev` แล้วหน้าเว็บแสดง "Connected" + heartbeat และ `npm test` ผ่าน

### P2 — Environment Model (`sim-core`) ✅
- [x] `SimClock` (dt คงที่, speed, pause, accumulator)
- [x] Tank water balance, Refill, Evaporation
- [x] LED → PPFD (position factor), DLI
- [x] Air temp / RH / Water temp / VPD, EC (salt mass), pH drift, Power
- [x] `defaultConfig.ts` พร้อมหน่วยและคำอธิบาย
- **ผ่านเมื่อ:** Unit tests AC-01, AC-02, AC-06, AC-07

### P3 — Plant Model: Water (`sim-core`) ✅
- [x] PlantState ครบทุก field (FR-20), Root access, Demand/Supply
- [x] Hydration, Water stress, Damage (ถาวร), Recovery, Health
- [x] Growth baseline (logistic) → LeafArea, LeafCount, RootLength, Stage
- [x] `Simulation.step()` รวม Environment + Plants + Sensors
- [x] Leak disturbance + Event detection
- **ผ่านเมื่อ:** Unit tests AC-03, AC-04, AC-05

### P4 — Server, Lab Session, Mock PLC ✅
- [x] `PlcAdapter` interface + write guard, `MockPlcAdapter` (manual / auto / offline)
- [x] `SensorProvider` + `SimulatedSensorProvider`
- [x] `LabSession`, `LabManager`, `EventLog`, `History`
- [x] REST routes + WebSocket snapshot stream
- [x] Scenario `water-shortage` (ระดับน้ำ 65% + รั่ว 1.5 L/h)
- **ผ่านเมื่อ:** Integration tests AC-08, AC-09, AC-10, AC-11

### P5 — Student Dashboard ✅
- [x] Layout 5 ส่วน (FR-50), Zustand store + WS client
- [x] Sensor panel, Actuator panel (manual control / auto mode), Plant detail
- [x] Speed / Pause / Reset, กราฟ (Water level, Hydration, Stress), Event log
- [x] Disclaimer "Educational Simulation"
- [x] Tank cross-section 2D (ระดับน้ำเทียบปลายราก, คลิกเลือกต้น), Scenario panel, Lab selector
- **ผ่านเมื่อ:** ค่าทุกช่องมาจาก Server และทุกปุ่มทำงาน (ตรวจด้วย Browser)

### P6 — 3D DWC Scene ✅
- [x] Tank + lid + water (level จริง) + net pots 6 ใบ + pipes + sensor probes
- [x] Procedural Green Oak + roots + `plantVisuals()` (unit test)
- [x] Actuators: LED (dimmable), Fan (หมุน), Humidifier (หมอก), Pumps, Air bubbles
- [x] Orbit/Zoom/Pan, select plant, click actuator, roots toggle, cutaway, day/night, low graphics
- [x] ดับเบิลคลิกต้นเพื่อซูม, ใบที่เหี่ยวนอนบนฝา, ป้ายชื่ออุปกรณ์, WebGL fallback เป็น 2D
- **ผ่านเมื่อ:** AC-12, AC-13, AC-14

### P7 — M1 Acceptance ✅
- [x] README ภาษาไทย (ติดตั้ง, รัน, ใช้ผ่าน LAN, ทดสอบ, แก้ปัญหา)
- [x] โหมด LAN: Server เสิร์ฟหน้าเว็บที่ build แล้วบนพอร์ตเดียว (`npm run serve`) และแสดง URL ของเครื่อง
- [x] Scenario `water-shortage` ทดสอบครบวงจร (Integration test + Browser)
- [x] ตรวจ AC-01 … AC-15 ครบ (Clean install จากสำเนาที่ไม่มี node_modules: `npm ci` → test 100/100 → build → เปิดผ่าน IP ใน LAN) แล้ว Tag `m1`

> **Milestone 1 เสร็จ 2026-10-16**

---

## Milestone 2 — Plant Behavior Engine

> **สถานะ 2026-10-18: P8–P15 และส่วนต่อ P16–P21 เสร็จ (Garden Game v2: P22–P25 ยังไม่เริ่ม) — รอผู้ใช้ตรวจ Layout/อุปกรณ์ และ Dashboard/คะแนน/Game Over และตรวจรับก่อน tag `m2`; ยังไม่เริ่ม M3**
>
> ใช้เลข Phase ต่อจาก M1: **P8 → P9 → P10 → P11 → P12 → P13 → P14 → P15** ทำตามลำดับและหยุดให้ผู้ใช้ตรวจทุก Phase

### ขอบเขตที่ใช้ดำเนินงาน (ผู้ใช้อนุมัติ P8–P11 และ P12–P15 ต่อเนื่อง)

- ครอบคลุม FR-09, FR-25, FR-26, FR-43 และ FR-53: Light/Low Light, Nutrient, Root Stress, Estimated Oxygen Status, Growth/Recovery, Timeline และ Curl
- คง Fixed step, Pure TypeScript, Seeded randomness, Water/Salt mass balance และกฎ Gateway เดิม พารามิเตอร์ Model ทุกตัวต้องมีหน่วยและคำอธิบายใน `defaultConfig.ts`
- **แนวทาง pH (ทำแล้วใน P10):** ปรับ Empirical Drift ให้มีสมดุลและอัตราเข้าใกล้สมดุลที่กำหนดใน Config แทน drift บวกคงที่ไม่สิ้นสุด โดยยังมีผลของ Refill/Dosing และยังจำลอง pH นอกช่วงได้ผ่าน Initial conditions ใน Test ไม่เพิ่ม pH actuator หรือ PLC address ใน M2 และไม่อ้างว่า A/B ควบคุม pH ได้แม่นยำ ต้องกำหนดสูตรและข้อจำกัดใน P8 ก่อนลงมือ P10
- **Estimated Oxygen Status:** ดัชนีไร้หน่วย 0–1 จาก Model ไม่ใช่ค่าจาก DO Sensor และไม่อ้างเป็น mg/L ส่งให้ Browser ผ่าน Snapshot โดยไม่เพิ่ม Sensor Register
- **Low Light:** ลด Growth ตามแสงที่ได้รับ ไม่ทำให้เกิด Water Stress หรือเหี่ยวทันที ช่วงมืดตาม Photoperiod ต้องไม่ถูกตีความเป็นความเสียหายโดยอัตโนมัติ
- **Timeline:** ดูแนวโน้มและ Event ย้อนหลังในหน่วยเวลาจำลองจาก History ใน Memory เลือกช่วงเวลาและต้นได้ ไม่รวมการย้อน Simulation, Replay 3D หรือ Persistence
- ไม่รวม SLMP, Teacher Dashboard, Auth, ฐานข้อมูล หรือ Scenario Library 10 บท ใช้ Test fixtures และขั้นตอนทดลองสำหรับตรวจรับ M2
- ค่า Threshold, Time constant และช่วงเวลาคาดหวังเป็นพารามิเตอร์เพื่อการสอน ต้องกำหนดและบันทึกก่อน Implementation ไม่ถือเป็นค่าชีววิทยาที่ผ่านการปรับเทียบ

### P8 — M2 Specification & Model Contract ✅

- [x] แก้ `SPEC.md` เพิ่มขอบเขต M2 และ AC-16 เป็นต้นไป พร้อม Traceability ไป FR และ Phase ที่ตรวจรับ
- [x] เพิ่ม Design ใน `ARCHITECTURE.md`: State/หน่วย/ช่วงค่า, สูตร Stress/Growth/Recovery, ลำดับ Step และความสัมพันธ์กับ Water/Salt balance
- [x] กำหนด Light exposure, Low Light, EC/pH response, Oxygen/Root Health, การรวม Stress และ Damage โดยหลีกเลี่ยงการนับผลซ้ำ
- [x] สรุปแนวทาง pH ข้างต้น รวม Initial conditions และสภาวะอ้างอิงที่พืชเติบโตได้ระยะยาว
- [x] กำหนด Data contract สำหรับ Snapshot/History/Events, ความหมาย Timeline, ขอบเขตการเก็บข้อมูล และการ Reset
- [x] จัด Test matrix: สภาวะเหมาะสม, Stress แยกชนิด, หลาย Stress พร้อมกัน, ฟื้นทัน/ฟื้นช้า, ข้ามเที่ยงคืน, ถังแห้ง, Pause/Reset และ Determinism
- **ผ่านเมื่อ:** แต่ละ AC มี Setup, Input, ระยะเวลาจำลอง, Expected result และ tolerance เชิงตัวเลข; แต่ละพารามิเตอร์มีหน่วย/ช่วง/เหตุผล; ประเด็น pH และ Timeline มีข้อสรุป; ดำเนินต่อ P9 ตามคำสั่งผู้ใช้ที่อนุมัติ P8–P11 ต่อเนื่อง
- **ขอบเขต:** เอกสารเท่านั้น ไม่แก้ Runtime ใน Phase นี้

- **ผลตรวจ:** Baseline tests 100/100 และ typecheck ผ่าน (WebSocket tests ต้องรันนอก sandbox ที่บล็อก localhost); ไม่มีการแก้ Runtime

### P9 — Light Stress & Low Light ✅

- [x] เพิ่มการสะสมและลด Light Stress ตาม PPFD รายต้น ความร้อน และสถานะน้ำ ด้วยเวลาจำลอง
- [x] ปรับ Light growth factor และ Low Light ตาม Contract ใน P8 รวมพฤติกรรม DLI ที่เปลี่ยนวัน
- [x] เพิ่ม Config และ Unit tests ของกลไกแสง โดยแยกตัวแปรน้ำ/อุณหภูมิในการเปรียบเทียบ
- **ผ่านเมื่อ:** PPFD สูงช่วงสั้นไม่ทำให้ Hydration/ภาพเหี่ยวกระโดด; Exposure ต่อเนื่องเพิ่ม Light Stress; ลดแสงแล้ว Stress ค่อยลด; Low Light ให้ Biomass เพิ่มน้อยกว่ากลุ่มควบคุมในเวลาเท่ากัน; Photoperiod ปกติไม่เกิด Damage เพียงเพราะกลางคืน; ค่าทั้งหมดอยู่ในช่วงที่กำหนด

- **ผลตรวจ:** AC-16…18 ผ่าน; tests 106/106 และ typecheck ผ่าน; ยังไม่เปลี่ยน Damage/Health รวมและ Visual mapping (P12/P14)

### P10 — Nutrient Stress & pH Behavior ✅

- [x] ปรับ pH Model ตาม Spec ที่ผ่านการตรวจใน P8 พร้อมทดสอบระยะยาว
- [x] คำนวณ Nutrient Stress จาก EC ต่ำ/สูงและ pH นอกช่วง รวมเวลาสะสมและการฟื้น
- [x] นำ Nutrient factor เข้า Growth ตาม Contract โดยคง Salt mass balance และข้อจำกัด A/B
- [x] เพิ่ม Config และ Unit tests แยก EC/pH เพื่อยืนยันสาเหตุ
- **ผ่านเมื่อ:** EC/pH ที่เหมาะสมมี Stress ต่ำกว่ากรณีผิดช่วง; Stress ทำให้ Growth ลดและค่อยฟื้นเมื่อสภาพดีขึ้น; Default pH ไม่ drift ไปชน Clamp โดยไม่มีสมดุลในรัน 30 วัน; Refill/Dosing มีผลตาม Spec และไม่มีการเพิ่มหรือลดเกลือเพื่อบังคับ EC ให้เหมาะสมเอง

- **ผลตรวจ:** AC-19…21 ผ่าน; tests 118/118 และ typecheck ผ่าน; รัน 30 วันจำลองที่ dt 1 s ทั้ง pH แยกกลไกและ Simulation พร้อมการดูแล

### P11 — Root Stress & Estimated Oxygen Status ✅

- [x] เพิ่ม Oxygen Model จาก Air Pump, Water Temperature และ Water Level ตาม P8
- [x] คำนวณ Root Stress/Root Health และผลต่อ Water uptake โดยใช้ Root access และน้ำที่ถังจ่ายได้จริงร่วมกัน
- [x] เพิ่ม Config และ Unit tests รวมกรณีถังแห้ง น้ำร้อน เปิด/ปิด Air Pump และรากยาวต่างกัน
- **ผ่านเมื่อ:** ปิด Air Pump ต่อเนื่องในสภาวะทดสอบทำให้ Oxygen/Root Health ลดและ Uptake ลด แม้น้ำยังถึงราก; เปิดใหม่แล้วค่อยฟื้น; อุณหภูมิน้ำมีผลตามทิศทางที่กำหนด; ปั๊มอากาศไม่แก้อาการรากพ้นน้ำ; ไม่มี NaN/Infinity เมื่อถังแห้ง และ Uptake รวมไม่เกินน้ำที่มีให้ใช้

- **ผลตรวจ:** AC-22…24 ผ่าน; tests 126/126 และ typecheck ผ่าน; ตรวจ Uptake ตรงกับน้ำที่ถังจ่ายจริง, Reset, รากยาว/ถังแห้ง และ Regression M1
- **เหลือตามแผน:** P12 รวม Stress เข้า Damage/Health; P13 ต่อ Oxygen/History/Events; P14 Diagnostics/Curl; หยุดให้ผู้ใช้ตรวจหลัง P11

### P12 — Integrated Growth, Damage & Recovery ✅

- [x] รวม Water/Light/Nutrient/Root effects เข้า Growth และ Health ในจุดเดียวตามสูตร P8
- [x] รวมการสะสม Damage ถาวรและข้อจำกัดในการฟื้น; จัดลำดับ Step ให้ผลระหว่าง Environment/Plants สอดคล้องกัน
- [x] เพิ่ม Test แบบหลาย Stress, Recovery ทันเวลา/ล่าช้า และ Healthy reference 30 วัน
- [x] ตรวจ Determinism ด้วย Seed และ Command schedule ตามเวลาจำลองเดียวกัน แบ่ง Tick ต่างกันที่ 1x/60x/360x โดยควบคุม Noise
- **ผ่านเมื่อ:** กลุ่ม Healthy เติบโตตามช่วงที่ P8 กำหนด; กลุ่ม Stress โตช้ากว่า; ฟื้นทันมี Damage ใกล้ศูนย์ตาม tolerance; ฟื้นช้า Damage ไม่ลดและเพดาน Health/Growth ต่ำลง; ทุก State มีขอบเขตและไม่มีค่าผิดปกติ; ผลไม่เปลี่ยนเพราะการแบ่ง Tick; M1 regression ผ่าน

- **ผลตรวจ:** AC-25/26 ผ่าน; tests 131/131 + typecheck ผ่าน; ตรวจ Healthy reference 30 วัน, หลาย Stress และ Recovery 48 h

### P13 — Server Data Flow, Events & History ✅

- [x] ส่ง State/Diagnostics ใหม่ผ่าน Shared types และ Snapshot ไป Browser โดย Calculation ยังอยู่ใน `sim-core`
- [x] เพิ่ม Event เริ่ม/คลาย Stress แต่ละชนิดพร้อม Hysteresis ป้องกัน Event ซ้ำทุก Step
- [x] ขยาย History สำหรับ Growth/Stress รายต้นและ Oxygen ตาม Contract โดยจำกัดจำนวนข้อมูลใน Memory
- [x] Integration tests: Sim → LabSession → REST/WS/History, Reset, สลับ/แยก Lab, Pause และ Fail-safe
- **ผ่านเมื่อ:** Snapshot/History ตรงกับ State ของต้นและเวลาจำลองที่บันทึก; Event เกิดเมื่อข้าม Threshold และไม่ Spam; Pause ไม่สร้างความคืบหน้าของ Model/History; Reset ล้างข้อมูลรอบเก่า; Lab ไม่ปะปน; PLC Allowlist และ Fail-safe เดิมยังผ่าน

- **ผลตรวจ:** AC-27 ผ่าน; tests 139/139 + typecheck ผ่าน; History 15 วัน, Lab isolation 24 h, Pause/Reset และ REST/WS

### P14 — Plant Diagnostics, Timeline, Growth Chart & Curl ✅

- [x] แสดง Stress, Root Health และ Estimated Oxygen Status พร้อมคำอธิบายไทยและหน่วยที่ถูกต้อง
- [x] เพิ่ม Growth chart รายต้นและ Timeline เลือกช่วงเวลาพร้อม Event จาก Server History ตามขอบเขต P8
- [x] ต่อ Light Stress เข้า `plantVisuals.ts` และ Curl ของใบ พร้อมทดสอบ Mapping; คง Droop จาก Water Stress/Damage
- [x] ตรวจ Browser ทั้ง 3D, 2D fallback, Low Graphics, เลือกต้น, สลับ Lab, Pause และ Reset
- **ผ่านเมื่อ:** กราฟ/ค่าตรงกับ Payload และต้นที่เลือก; ข้อมูลว่าง/หลัง Reset แสดงถูกต้อง; Curl เพิ่ม/ลดตาม State จาก Server; PPFD สูงอย่างเดียวไม่สั่งเหี่ยวทันที; ทุก Control ใช้งานได้และไม่มี Client คำนวณพฤติกรรมพืชเอง

- **ผลตรวจ:** AC-28 ผ่าน; tests 148/148 + typecheck + build ผ่าน; Browser 3D/2D/Low/Cutaway/Roots, 6/24 h/14 วัน, เลือกต้น, สลับ Lab และ Reset จากอีกแท็บล้างกราฟ/Events; WebGL fault fixture ยืนยัน fallback และแก้ภาพล้น/ปุ่ม 3D ที่ใช้ไม่ได้

### P15 — M2 Acceptance & Handoff ✅

- [x] ตรวจ AC ของ M2 ทุกข้อ พร้อมหลักฐาน Automated tests และ Browser checks ที่เหมาะสม
- [x] ตรวจครบวงจร: Healthy growth, High/Low Light, EC/pH ผิดช่วง, Air Pump OFF/ON, Water shortage และ Recovery ทัน/ล่าช้า โดยบันทึกวิธีตั้งสภาวะและผลที่คาดหวัง
- [x] รัน `npm test`, `npm run typecheck` และ `npm run build`; ตรวจรันโหมดห้องเรียนและ Regression ของ M1
- [x] อัปเดต README, SPEC checklist, ARCHITECTURE Implementation Notes, PHASES และสถานะ AGENTS พร้อมข้อจำกัดที่เหลือ
- **ผ่านเมื่อ:** AC ของ M2 ผ่านครบและ M1 ไม่ถดถอย; คู่มือทำซ้ำการทดลองได้; commit `phase(P15): ...`; หลังผู้ใช้ตรวจรับจึง tag `m2`

- **ผลตรวจ:** AC-16…29 ผ่านตามหลักฐานใน [M2-ACCEPTANCE.md](M2-ACCEPTANCE.md); tests 154/154 (22 files) + typecheck + build ผ่าน; เพิ่ม Integration 6 cases ผ่าน PLC/Model/History/Events; Browser เปิด production ผ่าน IP LAN ของเครื่อง Server ได้ และตรวจ Light/Root/Oxygen recovery จริง
- **ขอบเขตที่ยังไม่ตรวจ:** เครื่องนักเรียนอีกเครื่อง/Firewall ของห้องเรียน และ FX5U จริง; ยังไม่ tag `m2` และยังไม่เริ่ม Visual polish

### กติกาตรวจรับและงานถัดไป

- ทุก Phase: ทำให้เกณฑ์ผ่านครบ → `npm test` + `npm run typecheck` → อัปเดต Checklist/AC/Implementation Notes ตามจริง → commit `phase(Px): ...` → หยุดให้ผู้ใช้ตรวจ
- Unit tests ของแต่ละกลไกทำใน Phase นั้น ไม่เลื่อนไปรวมท้าย Milestone
- P8–P15 และส่วนต่อ P16–P25 เสร็จ (Garden Game v2 ครบ P21–P25); ผู้ใช้ตรวจ P25 แล้วสั่งปรับเงื่อนไขเกม P28–P30 ก่อน M3; **หยุดให้ผู้ใช้ตรวจ Layout/อุปกรณ์ และ Dashboard/ระบบเกม** ก่อนปรับรอบถัดไป; tag `m2` หลังผู้ใช้ตรวจรับเท่านั้น; ยังไม่เริ่ม M3

---

## P16 — Greenhouse Visual Polish (ส่วนต่อ M2 ตามคำสั่งผู้ใช้) ✅

ผู้ใช้อนุมัติปรับเฉพาะรูปลักษณ์ 3D ให้รู้สึกเหมือนเกมปลูกผัก โดยอ้างอิงภาพถัง DWC/โรงเรือน 3 ภาพ ไม่เริ่ม Milestone ใหม่และไม่เปลี่ยน Model พฤติกรรม

- [x] โรงเรือนแบบ Diorama, ฐานสวน, โครงโลหะ/แผงโปร่งแสง และมุมกล้องที่เห็นผักชัด
- [x] ใบ Green Oak มีพุ่ม/หยัก/เส้นใบ, Net pot และรากละเอียดขึ้น โดยขนาด/จำนวน/Stress ยังสัมพันธ์ State
- [x] ฝาถังสีขาว ถังใส น้ำ และอุปกรณ์แบบโรงเรือน พร้อมวัสดุและแสงสไตล์เกม
- [x] Controls, Selection, Low Graphics และ 2D เดิมใช้งานได้
- [x] tests/typecheck/build ผ่าน และตรวจ Browser พร้อมภาพก่อนส่งให้ผู้ใช้ตรวจ
- **ผ่านเมื่อ:** AC-30; commit แยก `phase(P16): ...` แล้วหยุดให้ตรวจ
- **ผลตรวจ:** tests 154/154 (22 files), typecheck และ production build ผ่าน; Browser ตรวจต้น 5/80 g, ถังแห้ง 12 h (Hydration 0%, Water stress 100%, Health 31 → ใบตกและเปลี่ยนสี), High/Low, Roots, Transparent → Cutaway → Opaque → Transparent, เลือกต้น/ซูม/คืนกล้อง, คลิกพัดลม และ 2D; ไม่พบ console error หลังตรวจ
- **ขอบเขต:** แก้เฉพาะ `apps/web/src/scene` และเอกสาร; ใช้ fixture Server แยกสำหรับตรวจภาพแล้วนำออก ไม่ Reset หรือเปลี่ยนคำสั่งใน Lab ผู้ใช้; รูปแบบ Stylized ยังรอผู้ใช้ตรวจความพอใจ

## P17 — Game Dashboard, Care Score & Game Over ✅

ผู้ใช้สั่งปรับ Dashboard ตามภาพตัวอย่าง ให้ฉากเป็นพื้นที่หลักและกดขยายข้อมูลได้ พร้อมคะแนนการดูแลและแพ้เมื่อต้นไม้ตายหมด เป็นส่วนต่อของ Lab เดิม ไม่เริ่ม M3

- [x] Dashboard แบบฉากเต็มพื้นที่ พร้อม HUD ย่อและแผงรายละเอียดที่เปิด/ปิดได้ รองรับจอแคบและ Keyboard
- [x] คะแนนจาก Server ตาม Contract ใน SPEC; Best ของรอบที่จบแยกตาม Lab/Scenario ใน Memory
- [x] ต้นตายเมื่อ Damage = 1; ไม่ดูดน้ำ/ไม่ฟื้น/ไม่โต; ทุกต้นตาย → Game Over พร้อมเริ่มรอบใหม่
- [x] Tests คะแนน/ตาย/Reset/แยก Lab และ Browser, typecheck/build; docs และ commit `phase(P17): ...`
- **ผลตรวจ:** AC-31 ผ่าน; 160/160 tests (24 files), typecheck และ build ผ่าน; Browser 1440×900 / 390×844 ตรวจ HUD, แผง Sensors/Actuators/Plant/Scenario/Chart/Timeline/Score, Escape/คืน Focus, Manual Fan ON, 2D/3D และไม่มี console error; fixture ถังแห้งตายครบที่ 1.17 วัน → Game Over → Timeline → ปลูกใหม่ได้ 6 ต้นและ Resume
- **ข้อจำกัด:** Best เป็นคะแนนรอบที่จบและมีอายุอย่างน้อย 24 h จำลองใน Memory ของ Server ควรเทียบรอบยาวเท่ากัน; Game Over ล็อกคะแนนแต่ยังตรวจ Environment/PLC ต่อได้; ไม่มี Leaderboard ข้ามผู้ใช้; เปิด preview ใหม่ที่พอร์ต 3304 โดยไม่หยุด Lab เดิม 3301

## P18 — Ventilation Fan Visual Refinement ✅

- [x] ปรับพัดลมตามภาพผู้ใช้: กรอบดำช่องกลม ใบพัดโค้ง 5 ใบแผ่ถึงขอบ ฝาครอบแกน สกรูและโครงยึดด้านหลัง
- [x] คงตำแหน่ง/การคลิก/M100 เดิมทั้งสองตัว; ลูกศรบอกทิศลมแสดงเมื่อ Fan ON เท่านั้น
- [x] ตรวจ Browser ใกล้/ไกล High/Low และ ON/OFF; tests/typecheck/build, docs และ commit `phase(P18): ...`

- **ผลตรวจ:** AC-32 ผ่าน; tests 160/160 (24 files), typecheck และ production build ผ่าน; Fan ON/OFF, ลูกศรลม, การคลิก M100, มุมหน้า/หลังและ High/Low ผ่านบน Server ทดสอบแยกพอร์ต 3306; แก้ error จาก Canvas remount ตอนสลับ Graphics ขณะมีป้าย โดยคง Canvas/กล้องและลด DPR/เงา/รายละเอียดแทน; Lab ผู้ใช้ไม่ถูก Reset

## P19 — Workspace Layout & Utility Equipment ✅

- [x] จอกว้างเปิด Sensors/Plant ซ้าย, Actuators ขวา และกราฟขวาล่างพร้อมกันได้; ปิด/เปิดจาก Dock และขยายอ่านได้ จอเล็กใช้ Dialog
- [x] Humidifier ตัวถังขาว/ฐานดำและละอองนุ่มคล้ายควัน ตาม Server command; Low ยังเห็นละออง
- [x] ชุดถังสำรอง/Water Refill Pump/Flow Sensor เชื่อมด้วยท่อ, Air Pump ตัวถังดำ, Power Meter มีหน้าจอค่า W จาก Server; คลิกอุปกรณ์เดิมได้
- [x] ตรวจ Browser จอกว้าง/แคบ, Panels, เลือกต้น, ON/OFF/Low และค่าจาก Server; tests/typecheck/build, docs และ commit `phase(P19): ...`
- ขอบเขต: ส่วนต่อ M2 ตามภาพผู้ใช้ ไม่เปลี่ยน Simulation/PLC mapping; ถังสำรองเป็นภาพประกอบ ไม่อ้างว่าจำลองปริมาณน้ำสำรอง; Air Pump ไม่บังคับ always ON นอก Fail-safe

- **ผลตรวจ:** AC-33 ผ่าน; tests 160/160 (24 files), typecheck และ production build ผ่าน; Browser 1440×900, 1280×720 และ 390×844 ตรวจ Toggle/Expand/Escape, Plant 3/Chart คงค่า, หมอก ON/OFF/Low/Pause, อุปกรณ์ 4 จุดและค่า Power Meter ตรง Snapshot; ไม่มี Console error; หยุดรอผู้ใช้ตรวจรับ P19
- **ตรวจรัน 2026-10-18 (หลัง commit P19):** `npm run dev` ขึ้นครบ — Server `http://127.0.0.1:3001` (lab01, Mock PLC: auto) และ Web `http://localhost:5173` ตอบ HTTP 200; tests 160/160 (24 files) และ typecheck ผ่านซ้ำ; รอบนี้ไม่ได้ตรวจภาพใน Browser (Chrome extension ไม่เชื่อมต่อ) — ยังรอผู้ใช้ตรวจรับ P16–P19 ก่อน tag `m2`

## P20–P22 — Garden Game Mode (ส่วนต่อ M2 ตามคำสั่งผู้ใช้)

> **ผู้ใช้อนุมัติ 2026-10-18:** Speed เพิ่ม 1440x และ 3600x; ชนะเมื่อต้นที่รอดทุกต้นถึง 100 g (มีต้นตายระหว่างทางยังชนะได้แต่คะแนนลด); Auto ยังเปิดใช้ใน UI จนกว่าโปรเจกต์เสร็จ (ค่อยปิดภายหลัง) แต่รอบที่ใช้ Auto ไม่นับ Best

> เป้าหมาย: ทำให้ Lab เล่นเหมือนเกมปลูกผัก เข้าใจง่าย — **Game Start → ดูแลด้วย Manual → เก็บเกี่ยว = ชนะ / ตายหมด = Game Over**, มี Score ระหว่างทางและหน้าแนะนำการดูแล; Auto ใช้เพื่อ Test เท่านั้น
> ไม่เปลี่ยน Model พืช/สมการ และไม่เปลี่ยน PLC mapping (D100–D112, D120, M100–M105, D200)

### P20 — Game Flow & Win Condition (sim-core + server) ✅
- [x] SPEC § 4.5: State machine `ready → playing → won | lost`; ก่อนกด Start เวลาจำลองไม่เดิน (paused); Reset กลับ `ready`
- [x] คำสั่ง WS `startGame` และ `harvest`; Harvest ได้เมื่อต้นที่รอดทุกต้นถึง `harvestAtG` (100 g) และรอดอย่างน้อย 1 ต้น → `won`
- [x] คะแนนสุดท้ายเมื่อชนะ = Care Score + Harvest Bonus ตามผลผลิต (Biomass รวมของต้นที่รอด) — สูตรและน้ำหนักอยู่ใน `defaultConfig.ts`
- [x] ถ้ารอบนั้นเคยใช้ Auto → ติดป้าย `testRun` ไม่นับ Best score; รอบเกมเริ่มที่ Manual เสมอ
- [x] เพิ่ม Speed 1440x และ 3600x เพื่อให้รอบ ~25–30 วันจำลองจบใน ~30 / ~12 นาทีจริง
- [x] Unit tests: state transitions, harvest guard, bonus, testRun, Reset/Best; `npm test` + typecheck → commit `phase(P20): ...`

- **ผลตรวจ:** AC-34 ผ่าน; tests 169/169 (26 files), typecheck และ build ผ่าน; ตรวจ REST บน Dev server: Lab ใหม่ `ready`/paused/manual, `resume` และ `harvest` → 409, `startGame` → playing, Speed 3600x รับได้; Web มีปุ่มเริ่มปลูก/เก็บเกี่ยวขั้นต่ำ (หน้าจอเต็มทำใน P21); ยังไม่ตรวจภาพใน Browser (Chrome extension ไม่เชื่อมต่อ); หยุดรอผู้ใช้ตรวจ P20

## P21–P25 — Garden Game v2 (ส่วนต่อ M2 ตาม [[GAME-DESIGN]])

> **ผู้ใช้อนุมัติ 2026-10-18 ("โอเคร")** ตามข้อเสนอ: 4 ด่าน + ดาว, เพิ่ม pH Down (M106) ใน P22, งบไฟ (เกินงบเสียดาวที่ 3); แทน P21–P22 เดิม (Game Screens / Care Guide → รวมไว้ใน P24)
> เนื้อหาคู่มือ: [[GAME-GUIDE]]

### P21 — Levels & Missions (sim-core + server) ✅
- [x] SPEC § 4.6 + AC-35; ด่าน L1–L4 ใน `sim-core/src/levels.ts` เริ่มจากช่วงการเติบโตต่างกัน (5/15/30/5 g) พร้อมเป้า g, เวลาจำกัด, งบไฟ, อุปกรณ์ที่ผู้เล่นคุม
- [x] `CareGame` รับ Mission: เป้าหมายแทน harvestAtG, ครบเวลา → เก็บอัตโนมัติถ้าพร้อม/มิฉะนั้น `lost` (`timeout`), สะสม `energyKWh`, ดาว 1–3
- [x] ผู้ช่วยฟาร์ม (`apps/server/src/lab/farmHelper.ts`) คุมอุปกรณ์ที่ล็อกด้วยเกณฑ์ Ladder ตัวอย่าง; ปฏิเสธการกดอุปกรณ์ที่ล็อก (409)
- [x] `selectLevel`, ปลดล็อกด่านถัดไป/ดาวสูงสุดใน Memory, testRun ไม่ปลดล็อก, Lab เริ่มที่ L1; Best แยกตามด่าน และบันทึกทุกรอบที่ชนะ
- [x] ปรับเป้าด้วย Simulation ตามสูตรคู่มือ: L1 5.6/8 วัน, L2 6.3/8, L3 7.5/9, L4 28.5/35, พลังงานต่ำกว่างบ, ได้ ⭐⭐⭐ ทุกด่าน (L2 ขยายจาก 7 → 8 วันเพราะเหลือเวลาแค่ 10%)
- [x] Web ขั้นต่ำ: ตัวเลือกด่าน, เป้า/วัน/งบไฟบน HUD, ดาวเมื่อชนะ, อุปกรณ์ล็อกแสดง 🔒 ผู้ช่วย, Game Over แยกสาเหตุหมดเวลา
- **ผลตรวจ:** AC-35 ผ่าน; tests 181/181 (28 files), typecheck และ build ผ่าน; Dev server: Lab เริ่ม L1 `ready`, กด Fan → 409, เลือก L3 ที่ล็อก → 409; ยังไม่ตรวจภาพใน Browser (Chrome extension ไม่เชื่อมต่อ); หยุดรอผู้ใช้ตรวจ P21

- **ปรับหลังผู้ใช้ตรวจ (2026-10-18):** แก้การ์ด CARE SCORE ซ้อนแผง Sensors บนจอกว้าง (การ์ด HUD ย้ายเข้าคอลัมน์ซ้ายเดียวกับแผง เรียงต่อกันเอง และซ่อนการ์ดสภาพแวดล้อมเมื่อเปิดแผง Sensors); เพิ่มเมนู 📖 **คู่มือ** ใน Dock (แท็บ ด่านนี้ / ทำอะไรตอนไหน / ถ้าเห็น → ทำ / ค่าที่ต้องดู) และหน้า **Briefing** เด้งตอนรอบอยู่ `ready` (เป้าหมาย, อุปกรณ์ที่คุม/ผู้ช่วยคุม, ต้องทำ, ระวัง, ปุ่มเริ่มปลูก); เนื้อหาใน `apps/web/src/dashboard/guideContent.ts` สรุปจาก [[GAME-GUIDE]]; ตรวจด้วย Headless Chrome 1908×924, 1280×720 และมือถือ (Chrome extension ไม่เชื่อมต่อ); tests 181/181, typecheck, build ผ่าน — งาน UI เต็มรูปแบบยังเป็น P24

- **Game Over Story (ผู้ใช้ขอ 2026-10-18):** หน้า Game Over เล่าเรื่องตามลำดับเวลา (ไฟไม่เคยเปิด, รากพ้นน้ำ, ถังแห้ง, กระหายน้ำ, ร้อน/แสงแรง, ปุ๋ยขาด/เกิน/pH ตาม EC ขณะนั้น, รากขาดอากาศ, ใบเหี่ยว, ต้นที่ตายจัดกลุ่มตามวัน), สาเหตุหลักรายต้นจาก Stress ที่ Server คงไว้ ณ ตอนตาย และ "ครั้งหน้าลองแบบนี้"; Timeout อธิบายต้นที่เล็กสุดเทียบเป้า; `apps/web/src/dashboard/lossStory.ts` + test 5 ข้อ; ตรวจกับรอบจริงบน Lab 01 (ไฟไม่เปิด + EC 3.06 → สาเหตุปุ๋ยเข้มเกิน); ปุ่ม "ปลูกใหม่" Reset แล้วให้ Briefing เด้งก่อนเริ่ม; tests 186/186, typecheck, build ผ่าน

### P22 — Dose Actuators + pH Down ✅
- [x] SPEC § 4.7 + AC-38 ก่อน; คำสั่ง `dose` (เติมน้ำ +10% = M102 120 s, ปุ๋ย = M103+M104 30 s, pH Down = M106 120 s) นับเวลาจำลองราย Step ผลเท่ากันทุก Speed; กดซ้ำต่อคิว ≤ 5; LED presets 0/50/80/100 (Slider เฉพาะ Free Play)
- [x] pH Down **M106**: DEVICE-MAP, Read M100–M106, Model `phDownPerMin` สเกลตามปริมาตร, Fail-safe OFF, Ladder ตัวอย่าง/Auto (D104 > 660 / ≤ 630), L4 ผู้เล่นคุม, ด่านอื่นผู้ช่วยสั่งโดสเมื่อ pH > 6.6; Gateway ยังห้ามเขียน M (FR-31)
- [x] Web: ปุ่มโดส 3 ปุ่มพร้อมเวลาที่เหลือ/🔒, แถว M106, ขวด+ปั๊ม pH Down ใน 3D คลิกดูข้อมูลได้, คู่มือในเกม/GAME-GUIDE แนะนำปุ่มโดสแทน "ลดเหลือ 60x"
- [x] Tests: โดสเท่ากันที่ 60x/3600x/Tick ต่างกัน, ผล +10% / EC +0.15 / pH −0.2, คิว, ยกเลิก, Auto/Fail-safe/ล็อก → 409, Auto ladder M106, ผู้ช่วย, pH Down Model → commit `phase(P22): ...`
- **ผลตรวจ:** AC-38 ผ่าน; tests 206/206 (31 files), typecheck และ build ผ่าน; Browser 1440×900: L1 แผงควบคุมแสดงโดส/🔒/M106/LED presets, โดสเติมน้ำ 2 ครั้ง = 240 s และหยุดเองที่ 3600x, คลิกปั๊ม pH Down แสดง M106; Free Play มีโดสครบ + สวิตช์ M106 + Slider, pH Down จริงลด 5.997 → 5.806
- **พบและแก้ระหว่าง P22:** ผู้ช่วยฟาร์มของ P21 เปิดปั๊มปุ๋ยค้างตามรอบ Poll → ที่ 3600x หลังเติมน้ำ EC พุ่ง 8.57 / pH 4.97 จึงเปลี่ยนเป็นสั่งปุ๋ยครั้งละ 1 โดสเมื่อ EC < 1.0 (หลังแก้ EC 1.41 / pH 6.36) พร้อม regression test
- **ต่างจากร่าง GAME-DESIGN:** โดสเป็น Server overlay ไม่เขียน Mock PLC memory (เหตุผลใน SPEC § 4.7)

### P23 — Events & Challenge ✅
- [x] SPEC § 4.8 + AC-39 ก่อน; เหตุการณ์ 5 ชนิด (`sim-core/src/challenges.ts`): คลื่นความร้อน +5 °C 6–8 ชม., ถังรั่ว 1.5 L/h จนซ่อม, ไฟดับ 2–3 ชม. (ปิดทุกตัวรวม Air Pump/LED, โดสหยุดนับ), อากาศแห้ง RH −20% 12 ชม., น้ำประปาด่าง pH 8.0 24 ชม.
- [x] ตาราง Deterministic ตาม Seed + ด่าน (L3 คลื่นความร้อน 1–2 ครั้ง วันที่ 1–7, L4 3–4 ชนิดไม่ซ้ำ วันที่ 3–30, ห่างกัน ≥ 2 วัน); เตือนก่อน 6 ชม.; Snapshot แสดงเฉพาะที่เตือนแล้ว
- [x] Auto-pause เฉพาะโหมดด่าน: เตือน/เริ่มเหตุการณ์ และค่าแดงครั้งแรกต่อค่า (น้ำ EC pH อุณหภูมิ RH — ช่วงสีย้ายไป `@gol/shared` SENSOR_RANGES); `setAutoPause`, `repairLeak`
- [x] สมดุลด่าน: L3 ขยาย 9 → 10 วัน (วัดได้เหลือเวลาแค่ 6–17%); L4 คงเดิม (เหลือ 16–17%, ⭐⭐⭐ ทุก Seed 1–5)
- [x] Web: การ์ด ⚠️ เหตุการณ์ (นับถอยหลัง, ปุ่ม 🔧 ซ่อมถัง), แถบ "ผู้ช่วยหยุดเกมให้" + เล่นต่อ, สวิตช์ "⏸ หยุดอัตโนมัติ" บนแถบบน, คู่มือในเกม L3/L4 เพิ่มเรื่องเหตุการณ์
- **ผลตรวจ:** AC-39 ผ่าน; tests 229/229 (33 files), typecheck และ build ผ่าน; Browser 1440×900 บน Server ทดสอบแยก (พอร์ต 3401, L4 + ตารางกำหนดเอง): หยุดเกม 5 ครั้งตามลำดับ เตือนคลื่นความร้อน → เตือนถังรั่ว → คลื่นความร้อนเริ่ม → อุณหภูมิอากาศแดง 29.1 °C → ถังรั่ว, กดซ่อมถังแล้วสถานะ repaired, ปิดสวิตช์แล้วแถบหาย; ไม่มี Console error; ไม่แตะ Lab ผู้ใช้ที่พอร์ต 3001
- **ผู้ใช้ตรวจรับแล้ว 2026-10-19:** ทดลองใน Browser บน Server ทดลองแยก (L4 + เหตุการณ์ครบ 5 ชนิด) — ผ่าน
- **หมายเหตุ:** เหตุการณ์ใน L4 ตามสูตรดูแลมีผลต่อสุขภาพน้อย (สุขภาพเฉลี่ยยัง 100%) ความยากหลักคือเวลา; Auto-pause หยุดหลังจบ Tick ที่ตรวจพบ (ช้าได้ ≤ 6 นาทีจำลองที่ 3600x)

### P24 — Simple Game UI ✅
- [x] SPEC § 4.9 + AC-40 ก่อน; โหมดด่านใช้หน้าจอเกม 5 ส่วน (`apps/web/src/game/`): แถบบน (ด่าน/วัน/เวลา/Speed/เป้า = ต้นเล็กสุด ÷ เป้า/คะแนน/งบไฟ/เลือกด่าน/หยุดอัตโนมัติ/เก็บเกี่ยว), มาตรวัด 4 ตัว (+pH เมื่อคุม pH Down) สีจาก SENSOR_RANGES และลูกศรจาก History, ฉาก + การ์ดเหตุการณ์, กล่องผู้ช่วย 💬, แถบปุ่ม (LED preset, โดส 3 ชนิด, สวิตช์ 3 ตัว, 🔒, Manual/Fail-safe guard)
- [x] ลิ้นชัก 🔬 รวมแผงเดิม 7 แท็บ; หน้าเลือกด่าน (การ์ด 4 ด่าน + Free Play) ใช้รายละเอียดด่านจาก Server; หน้าผ่านด่าน (ดาว, ผลผลิตรายต้น, +g เฉลี่ย, เวลา, พลังงาน, ด่านถัดไป/เล่นซ้ำ); Briefing/Loss story/คู่มือเดิมใช้ต่อ; Free Play คง Layout เดิม
- [x] Unit tests `gameModel` 11 ข้อ (มาตรวัด, ลูกศร, เป้า, ลำดับข้อความผู้ช่วย, ล็อกตามด่าน)
- **ผลตรวจ:** AC-40 ผ่าน; tests 240/240 (34 files), typecheck และ build ผ่าน; Browser 1440×900: 5 ส่วนพอดีจอไม่ต้องเลื่อน, LED 80% → มาตรวัดแสงเขียว, โดสเติมน้ำนับถอยหลัง, ปุ่มที่ล็อก 5 ตัวกดไม่ได้, ลิ้นชัก 7 แท็บ/Escape, เลือกด่าน, สลับ Free Play ↔ L1; มือถือ 375×812: มาตรวัดเป็นแถวเลื่อนได้, ไม่มีส่วนทับกัน, แถบปุ่มเลื่อนแนวนอน, ลิ้นชักเป็น Bottom sheet; ไม่มี Console error นอกจาก WebSocket ตอน Server ยังเริ่มไม่เสร็จ
- **แก้ระหว่างทาง:** จอแคบแถวมาตรวัดถูก Grid บีบจนหาย (แถวที่ overflow มี min-height 0) จึงให้จอแคบเป็นหน้ายาวเลื่อนลงได้
- **ยังไม่ได้ตรวจใน Browser:** หน้าผ่านด่านกับข้อมูลจริง (ต้องเล่นจนชนะ) — ตรวจผ่าน typecheck/โค้ด และใช้ข้อมูลจาก Snapshot เดิม

### P24b — กลับไปใช้ Layout P19 (ตามผู้ใช้ตรวจ P24) ✅
- [x] ผู้ใช้ตรวจ P24 (2026-10-20) แล้วชอบ Layout เดิม (ฉาก 3D กลาง, การ์ดซ้าย, แผงควบคุมขวา, Dock ล่าง) มากกว่าหน้าจอเกม 5 ส่วน → แก้ SPEC § 4.9 + AC-40 ก่อน
- [x] ทุกโหมดใช้ Layout P19; ลบ `game/GameScreen.tsx`, `game/ScienceDrawer.tsx` และโค้ดมาตรวัด (`gauges`/`trendOf`/`lightStatus`) พร้อมเทสต์
- [x] เก็บ 3 ส่วนที่ผู้ใช้เลือก: ปุ่ม 🗺️ เปิดการ์ดเลือกด่าน (แทน Dropdown), ข้อความผู้ช่วย 💬 เหนือ Dock (เฉพาะโหมดด่าน, `game/HelperBubble.tsx`), หน้าผ่านด่าน (เปิดซ้ำได้จากการ์ด "เก็บเกี่ยวสำเร็จ")
- [x] แก้ Bug: `sendCommand` คืน false เมื่อ WebSocket ส่ง Snapshot รอบใหม่มาก่อน HTTP ตอบ (selectLevel/reset) ทำให้ Dialog เลือกด่านไม่ปิด — ตอนนี้ถือว่าคำสั่งสำเร็จ
- **ผลตรวจ:** AC-40 ผ่าน; tests 236/236, typecheck และ build ผ่าน; Browser จอกว้าง: Layout เดิม + ข้อความผู้ช่วยห่าง Dock 22 px, การ์ดเลือกด่านเปิด/เลือกแล้วปิดเอง → Briefing เด้ง, Free Play ไม่มีข้อความผู้ช่วย; มือถือ 375×812: ข้อความผู้ช่วยห่าง Dock 8 px (เดิมทับ 2 px แก้แล้ว); ไม่มี Server error
- **ยังไม่ได้ตรวจใน Browser:** หน้าผ่านด่านกับข้อมูลจริง (ต้องเล่นจนชนะ)

### P25 — Plant Feedback ✅
- [x] ผู้ใช้ตรวจรับ P24b และสั่งเริ่ม P25 (2026-10-20); SPEC § 4.10 + AC-41 ก่อน
- [x] sim-core: `PlantState` เพิ่ม `biomassDayStartG`, `gainYesterdayG` (อัปเดตตอนเที่ยงคืนจำลอง), `stageChangedAtS` + Event `plant.stage`; ไม่เปลี่ยนสมการพืช
- [x] shared `plantFeedback.ts`: `plantMood`, `plantCause` (💧/🫧/🔥/⚗️/🧪/🌑), `isDaytime` (ย้ายจาก web), `showGainBadge`, `isCelebrating` + Unit tests
- [x] ฉาก 3D: ป้ายเหนือแต่ละต้น (Mood + สาเหตุ, แถบ Damage, "+x.x g" ช่วง 00:00–03:00, "🎉 ใบอ่อน!/พร้อมเก็บ!" + วงแหวนทอง 3 ชม.จำลอง); สีใบแยกตาม Stress (น้ำ/ปุ๋ย-pH/แสง/Damage); ต้นตายน้ำตาลเข้ม ใบตก เอนล้ม; แผงต้นผักแสดง Mood/สาเหตุ/โตเมื่อวาน
- **ผลตรวจ:** AC-41 ผ่าน; tests 247/247 (35 files), typecheck และ build ผ่าน; Browser (3600x): ป้ายครบ 6 ต้น, กลางวันไฟปิด → 🌑, เที่ยงคืนขึ้น "+0.8…+1.7 g" และหายหลัง 03:00, ต้นที่ 5 ถึง 15 g → "🎉 ใบอ่อน!" + วงแหวนทอง, โหลดหน้าใหม่ไม่มี Console error
- **แก้ระหว่างทาง:** ป้ายแบบ drei `Html` สร้าง React root แยกต่อป้าย → ป้ายต้นที่ 1 ว่างและมี Error "synchronously unmount a root" จึงเปลี่ยนเป็น DOM ชั้นเดียวเหนือ Canvas ที่ Lettuce เขียนตำแหน่งจอทุกเฟรม; ข้อความ "+g เมื่อวาน" ยาวทับกันบนจอแคบ จึงย่อเป็น "+x.x g"
- **ยังไม่ได้ตรวจใน Browser:** ภาพต้นตาย (เอนล้ม/น้ำตาลเข้ม) และสีใบตาม Stress แต่ละชนิด — ตรวจด้วย Unit test ของ `plantVisuals`; ภาพตัดขวาง 2D ยังไม่มีป้าย

## P28–P30 — ปรับเงื่อนไขเกม (ผู้ใช้ลองด่าน 1, 2026-10-20)

> ผู้ใช้สั่ง "ยังไม่ไป M3 แก้เงื่อนไขเกมก่อน" — ให้ผู้เล่นเลือกได้ว่าจะ **ปลูกให้ผ่าน** หรือ **ควบคุมให้ดีเพื่อทำคะแนนสูง**; ทำทีละ Phase และหยุดให้ผู้ใช้ตรวจทุก Phase; ยังไม่ tag m2

### P28 — Stamina panel ต้นผัก ✅
- [x] SPEC § 4.11 + AC-42 ก่อน
- [x] แผงต้นผักเป็นแถบ Stamina แบบเกม Survival (`dashboard/plantStamina.ts` + `Stamina` ใน `PlantDetail.tsx`): ❤️ Health, 💧 น้ำในต้น, 🧪 ปุ๋ย, ☀️ แสงพอดี, 🫧 ราก, 🛡️ ความแข็งแรง — แถบหนาพื้นเข้ม ไอคอนซ้าย ชื่อ/% ในแถบ ค่ามาก = ดี; < 60 % สีอำพัน, < 30 % สีแดง + ขอบเตือน; รายละเอียดเทคนิคเดิมอยู่ในส่วนพับ
- [x] แก้ Bug: ต้น Damage 100% ที่ยังไม่อยู่ใน `deadPlantIds` แสดง "ไม่มีปัญหาเด่น"/"โตเมื่อวาน"/ระยะพร้อมเก็บ → `isPlantDead` ใช้ Damage ด้วย (แผงต้นผักและป้ายในฉาก), แถบเป็นสีเทา
- **ผลตรวจ:** AC-42 ผ่าน; tests 251/251 (36 files), typecheck และ build ผ่าน; Browser: Dialog ต้นผักแสดง 6 แถบตามภาพตัวอย่าง, สาเหตุ 🌑 ก่อนเปิดไฟ, ส่วนพับเปิดได้; ไม่มี Console error
- **ยังไม่ได้ตรวจใน Browser:** สีเตือน/สีเทาของต้นตายกับข้อมูลจริง — ตรวจด้วย Unit test

### P28b — กลับไปใช้แผงต้นผักแบบเดิม ✅
- [x] ผู้ใช้ตรวจ P28 (2026-10-20): "ไม่ชอบ เอาแบบเดิม" → แก้ SPEC § 4.11 + AC-42 ก่อน
- [x] แผงต้นผักกลับเป็นแบบ P25; ลบ `dashboard/plantStamina.ts`, เทสต์ และ CSS `.stamina*`
- [x] คงการแก้ Bug ต้นตาย: ย้าย `isPlantDead` (Damage ≥ 1 หรือใน `deadPlantIds`) ไป `packages/shared/src/plantFeedback.ts` ใช้ทั้งแผงต้นผักและป้ายในฉาก + Unit test
- **ผลตรวจ:** AC-42 ผ่าน; tests 248/248 (35 files), typecheck และ build ผ่าน; Browser: Dialog ต้นผักกลับเป็น Meter แบบเดิม ไม่มี Console error หลังโหลดใหม่

### P29 — น้ำล้นเสียคะแนน ✅
- [x] SPEC § 4.12 + AC-43 ก่อน
- [x] sim-core `CareGame.step` รับน้ำล้นต่อ Step และกำลังปั๊มเติมน้ำ → `game.overflowL`, `overflowKWh`, `overflowPenalty` (10 คะแนน/L สูงสุด 300 จาก `cfg.game`); คะแนน = max(0, คะแนนดูแล − หัก); นับเฉพาะ `playing`, ไม่ทำให้แพ้/ไม่ลดดาว; โดสเติมน้ำที่ล้นก็นับ (ผ่านบิต Refill)
- [x] UI: การ์ด CARE SCORE "💧 ล้น x L · ⚡ y kWh · −z", หน้าคะแนน/หน้าผ่านด่านแสดงรายการหัก, ข้อความผู้ช่วยขณะล้น (หลังไฟดับ/ถังรั่ว), แถบน้ำล้นในฉากบอกคะแนนที่เสีย
- **ผลตรวจ:** AC-43 ผ่าน; tests 252/252 (35 files), typecheck และ build ผ่าน; Browser (60x, เปิดเติมน้ำค้าง): ล้น 12.3 L → −123 คะแนน, kWh ขึ้น, ผู้ช่วยเตือน, ยัง playing; ปิดปั๊มแล้วข้อความกลับปกติ; ไม่มี Console error
- **หมายเหตุสมดุล:** ที่ 60x ล้น 6 นาทีจำลองเสีย ~120 คะแนน (ปั๊ม 2 L/min) — ปรับ `overflowPenaltyPerL`/`overflowPenaltyMax` ได้ใน Config ถ้าแรงไป

### P30 — เปิด LED นานเกินเกิดความเครียด ✅
- [x] SPEC § 4.13 + AC-44 ก่อน
- [x] sim-core: `PlantState.lightLoadH` (ชั่วโมงแสงสะสมที่ยังไม่พัก) — PPFD ≥ 60 สะสม `min(1, PPFD/250)` h/h, ต่ำกว่านั้นล้าง 3 h/h × (1 − PPFD/60); Photoperiod stress = (load − 18)/8 × 0.6 รวมกับ Light stress เดิมแบบ max; พารามิเตอร์ใน `cfg.light`
- [x] เพดาน 0.6 < เกณฑ์ Damage 0.7 → เปิดไฟทั้งวันทำให้โตช้าแต่ไม่ตาย; ตาราง 06–22 ไม่เกิด Stress; สูตรดูแลยังผ่าน L1–L4 (levels tests เดิมผ่าน)
- [x] เทสต์เดิม 4 ข้อที่ตั้งใจเปิดไฟต่อเนื่องเพื่อทดสอบกลไกอื่น (แสงน้อย, Damage ฟื้น, แสงแรงใน M2 acceptance) ตั้ง `photoperiodMaxStress: 0` เพื่อแยกผล + เทสต์ P30 ใหม่ 3 ข้อ
- [x] UI: แผงต้นผักแถว "แสงสะสม (ยังไม่พัก)", สาเหตุ 🔥 "แสงมาก/เปิดไฟนานเกิน", ผู้ช่วยเตือนเมื่อ load ≥ 16 ชม. และไฟเปิด, Briefing ด่าน 1 เพิ่มข้อระวังเรื่องไฟและน้ำล้น
- **ผลตรวจ:** AC-44 ผ่าน; tests 256/256 (35 files), typecheck และ build ผ่าน; Browser (3600x, LED 80% ค้าง): 18 ชม. ผู้ช่วยเตือน "เปิดไฟมา 18 ชม.…", 20 ชม. Light stress 0.07 เริ่มขึ้น, แผงต้นผักแสดง 20.3 h; ไม่มี Console error
- **หมายเหตุ:** ค่าเกณฑ์เป็นค่าเชิงการสอน ยังไม่ปรับเทียบกับข้อมูลจริงของผักกาด

### P31 — สิ่งที่ต้องดูของด่าน (Level Watch HUD) ✅
- [x] ผู้ใช้ลอง P30 แล้วขอ (2026-10-20): แสดงค่าที่ต้องดูของแต่ละด่าน + น้ำหนัก/เวลาที่เหลือ ตามภาพร่าง (หน้าปัดกลมด้านบนฉาก) → SPEC § 4.14 + AC-45 ก่อน
- [x] `LevelInfo.startBiomassG` (ส่งจาก Server), `LIGHT_LOAD_STRESS_H` ใน shared
- [x] `game/watchModel.ts` (Pure): `watchDials` เลือกมาตรวัดตามอุปกรณ์ของด่าน (L1 น้ำ/แสง PPFD/แสงสะสม, L2 +EC, L3 +อุณหภูมิ/ความชื้น, L4 +pH) ช่วงจาก `SENSOR_RANGES`, PPFD 200–350, แสงสะสม < 16 ชม.; `watchGoal` (เป้า/ต้นเล็กสุด/เริ่ม/เวลาที่เหลือ) + Unit tests 4 ข้อ
- [x] `game/LevelWatch.tsx`: การ์ดเป้าหมาย + หน้าปัด SVG 240° (เหลือง = พอรับได้, เขียว = แนะนำ, เข็ม, ตัวเลข, ช่วงแนะนำ); เฉพาะโหมดด่าน; แถบหยุดเกมเลื่อนลงใต้แถบนี้บนจอกว้าง
- **ผลตรวจ:** AC-45 ผ่าน; tests 260/260 (35 files), typecheck และ build ผ่าน; Browser 1440×900: แถบถัดจากคอลัมน์การ์ดด้านบนฉาก, 900×900: ถัดคอลัมน์การ์ดใต้ Toolbar, 375×812: ใต้แถวการ์ด ไม่ทับการ์ดผัก/Dock (วัดด้วยตำแหน่ง Element); ไม่มี Console error หลังรีสตาร์ท Dev server
- **แก้ระหว่างทาง:** ตั้งชื่อ `levelWatch.ts` ชนกับ `LevelWatch.tsx` บน Windows (ไม่สนตัวพิมพ์) → เปลี่ยนเป็น `watchModel.ts` และต้องรีสตาร์ท Vite; จอมือถือแถบแรกทับการ์ดผัก → ย้ายขึ้นใต้แถวการ์ด
- **ยังไม่ได้ตรวจใน Browser:** ด่าน 2–4 (ต้องปลดล็อก) — หน้าปัด EC/อุณหภูมิ/ความชื้น/pH ตรวจด้วย Unit test

## P32–P34 — เหตุผลการควบคุมอุปกรณ์ (ผู้ใช้สั่ง 2026-10-20)

> เป้าหมาย: ผู้เล่นเห็น "เกิดปัญหาอะไร → ควบคุมอุปกรณ์อะไร → ผลดีและผลข้างเคียง" ทุกผลมาจาก Model บน Server; ไม่เปลี่ยน Layout ที่ผู้ใช้เลือก; ทำทีละ Phase และหยุดให้ผู้ใช้ตรวจ

**ผลตรวจ Model ปัจจุบัน (2026-10-20):** Fan (ลด LED heat เข้าหาห้อง ไม่ต่ำกว่าห้อง, RH ลด), Refill (น้ำต่ำ → Hydration ลด; ล้น → เกลือออกกับน้ำล้น + น้ำประปาเจือจาง EC/ดัน pH, หักคะแนน P29), Nutrient A+B (EC ต่ำ → Stress, ช่วง 0.8–1.6 ไม่มีโบนัส, เกิน → Stress), Air Pump (Oxygen → Root health → ดูดน้ำ), pH Down (pH สูง/ต่ำเกิน → Nutrient stress), Light (แสงน้อยโตช้า, แสงแรง/นานเกิน → Light stress, LED เพิ่มความร้อนและความต้องการน้ำ) **มีครบแล้ว**; ที่ขาดคือ **ความเครียดจากสภาพอากาศ (VPD)** สำหรับ Humidifier

### P32 — ตรวจเหตุผลอุปกรณ์ด้วย Scenario tests ✅
- [x] SPEC § 4.15 (ตาราง ปัญหา → อุปกรณ์ → ผลดี → ผลข้างเคียง) + AC-46 ก่อน
- [x] `packages/sim-core/test/deviceRationale.test.ts` — 12 Scenario (7 อุปกรณ์) เทียบเปิด/ไม่เปิดด้วย Seed เดียวกัน: Fan ลดความร้อน LED เข้าหาห้อง ไม่ต่ำกว่าห้อง/RH ลด/โตดีขึ้น; Humidifier RH เพิ่ม ความต้องการน้ำลด; Refill น้ำต่ำ Hydration ลด เติมแล้วฟื้น, ล้นแล้ว EC ลด pH ขึ้นหาน้ำประปา หักคะแนนแต่ยังเล่น; Nutrient EC ต่ำเครียด โดส A+B ฟื้น, ในช่วงไม่มีโบนัส, เกินเครียด; Air Pump ปิดนาน Oxygen/Root health/การดูดน้ำลด โตช้าแม้น้ำเต็ม; pH Down pH สูงเครียดแม้ EC พอ โดสแล้วฟื้น เปิดค้างต่ำเกินเครียด; Light มืดไม่โต หรี่โตช้า แรงเกินเพิ่มความร้อน/ความต้องการน้ำ/Light stress
- [x] ไม่พบจุดที่ Model ขัดกับตาราง → ไม่แก้โค้ด Model
- **ผลตรวจ:** AC-46 ผ่าน; tests 272/272 (36 files), typecheck และ build ผ่าน
- **ข้อสังเกตจากการตรวจ:** ไฟ 80 % ไม่เปิดพัดลม อากาศขึ้น ~29–31 °C (ห้อง 24 ± 2 + LED 4.8 °C) ทำให้โตช้ามาก (temperatureFactor) — ด่าน 1–2 ผู้ช่วยฟาร์มคุมพัดลมให้ จึงไม่กระทบสมดุลด่าน แต่ควรอธิบายในคู่มือ (P34)

### P33 — ความเครียดจากสภาพอากาศ (VPD) สำหรับ Humidifier ✅
- [x] วัดก่อนตั้งเกณฑ์: สูตรดูแล L1–L4 ได้ VPD 0.93–1.6 kPa (คลื่นความร้อนสูงสุด ~1.96) → SPEC § 4.16 + AC-47
- [x] sim-core `plant/air.ts`: `dryAirStress` (VPD > 1.7 → เต็มที่ 2.5) และ `humidAirStress` (VPD < 0.5 → เต็มที่ 0.2) เพดาน 0.5, rise/recovery 6 ชม. (`cfg.airStress`); รวมแบบไม่หักซ้ำ: แห้งอยู่กลุ่มน้ำ, ชื้นจัดอยู่กลุ่มธาตุอาหาร (`combinedStress`); รวมใน Health แต่ต่ำกว่าเกณฑ์ Damage; Event `plant.dryAir_stress`/`plant.humidAir_stress`
- [x] shared: `airComfort` (แห้ง/เหมาะสม/ชื้นจัด), สาเหตุ 🏜️/💦, `SENSOR_RANGES.vpdKPa` ok 0.5–1.7 / warn 0.3–2.3
- [x] UI (ไม่เปลี่ยน Layout): Meter Dry/Humid air stress ในแผงต้นผัก, หน้าปัด "อากาศ" (แทน ความชื้น) ด่านที่คุมหมอก แสดงคำ + RH %, ข้อความผู้ช่วยตาม VPD (แห้ง → เปิดหมอก, ชื้นจัดขณะเปิด → ปิด, ด่านที่ล็อก → ผู้ช่วยฟาร์มดูแล)
- **ผลตรวจ:** AC-47 ผ่าน — (1) VPD 2.6 น้ำพอ Stress ขึ้นช้า ๆ ถึง ~0.5 โตช้ากว่า; (2) ห้อง 35 % เปิดหมอกแล้ว VPD ลด Stress ลดเกินครึ่ง โตดีกว่า; (3) เปิดหมอกค้าง กลางคืนชื้นจัด Stress > 0.1 ปิดแล้วลดเหลือ < 1/5; (4) สูตรดูแล 72 ชม. ไม่มี Air stress, ชื้นจัดสุดขีด 5 วันไม่มี Damage; (5) Tick 1 s vs 60 s ได้ผลเท่ากัน + levels tests ⭐⭐⭐ เดิมผ่าน; (6) P29 tests เดิมผ่าน; tests 282/282 (37 files), typecheck และ build ผ่าน; Browser: Meter ใหม่แสดง 0 % ที่ VPD 1.10, ไม่มี Console error
- **ยังไม่ได้ตรวจใน Browser:** หน้าปัด "อากาศ" (ด่าน 3–4 ต้องปลดล็อก) — ตรวจด้วย Unit test

### P34 — อธิบายเหตุผลในคู่มือ/ผู้ช่วย/ข้อมูลอุปกรณ์ ✅
- [x] SPEC § 4.17 + AC-48 ก่อน; ผู้ใช้อนุญาตให้แก้และ commit `docs/GAME-GUIDE.md` รวมกับการจัดรูปของผู้ใช้ (2026-10-20)
- [x] `dashboard/deviceRationale.ts` แหล่งเดียวของ ปัญหา/ผลดี/ระวัง ต่อ Actuator → การ์ดข้อมูลอุปกรณ์ในฉาก 3D (3 บรรทัดในการ์ดเดิม) และแท็บใหม่ "อุปกรณ์ทำอะไร" ในคู่มือ 📖 (ระบุ 🔒 อุปกรณ์ที่ผู้ช่วยดูแล)
- [x] คู่มือในเกม: Briefing L3/L4, กิจวัตร, ถ้าเห็น→ทำ (อากาศแห้ง/ชื้นจัด, แสงสะสม, pH ต่ำ, น้ำล้น), ค่าที่ต้องดู (อากาศ VPD, แสงสะสม), กฎทอง (น้ำล้นหักคะแนน)
- [x] ผู้ช่วย: pH ต่ำกว่า 5.5 (ปิด pH Down ถ้าเปิดค้าง + เติมน้ำ), pH สูงบอกเหตุผล, อากาศร้อนบอกว่าพัดลมเย็นได้ถึงห้อง
- [x] `docs/GAME-GUIDE.md`: แถวอากาศ/แสงสะสม, Humidifier ใหม่, หัวข้อ 5.1 ตารางเหตุผลอุปกรณ์, ความสัมพันธ์/ถ้าเห็น→ทำ/กิจวัตร/คะแนน/สรุป ตรงกับ P29–P33
- **ผลตรวจ:** AC-48 ผ่าน; tests 285/285 (38 files), typecheck และ build ผ่าน; Browser: แท็บ "อุปกรณ์ทำอะไร" แสดงครบ 7 อุปกรณ์พร้อม 🔒 ไม่มี Console error; Layout ไม่เปลี่ยน
- **ยังไม่ได้ตรวจใน Browser:** การ์ดข้อมูลอุปกรณ์ (คลิกอุปกรณ์ในฉาก — พัดลมถูก HUD บังที่ขนาดแผง Preview) ใช้ข้อมูลชุดเดียวกับแท็บคู่มือที่มี Unit test

### P35 — แถบ Growth สู่การเก็บเกี่ยว ✅
- [x] ผู้ใช้ขอ (2026-10-20, ภาพร่าง): แถบ 0–100 % จนเก็บเกี่ยวได้ + Animation อัตราโต "+0.20 โตตามปกติดี / +0.10 โตช้า / +0.05 ช้ามาก / 0.00 ไม่โตเลย" → SPEC § 4.18 + AC-49
- [x] sim-core: `growthEfficiency()` แยกตัวคูณจากสมการ Growth เดิม (ผลการโตไม่เปลี่ยน — tests เดิมผ่านทั้งหมด); `PlantState.growthGPerH`/`growthEfficiency`; `CareProgress.harvestProgress` = ต่ำสุดของต้นที่รอดเทียบเป้า (100 % ⇔ `canHarvest`)
- [x] `game/growthModel.ts` (Pure): ระดับจาก efficiency ≥ 0.7 ปกติดี / ≥ 0.35 โตช้า / > 0.02 ช้ามาก / ไม่โตเลย, กลางคืนไฟปิด = 🌙 พักกลางคืน; ใช้ต้นเล็กสุดที่รอด
- [x] `game/GrowthMeter.tsx`: แนวตั้ง (จอกว้าง ชิดซ้ายแผงควบคุม, ใต้แถบสิ่งที่ต้องดูในโหมดด่าน) และแนวนอน (จอแคบ ในแถวการ์ด HUD); ป้าย "+x.xx" ลอยขึ้นหนึ่งครั้งต่อชั่วโมงจำลอง (key = ชั่วโมงจำลอง, Pause ไม่เกิด, reduced-motion ปิด)
- **ผลตรวจ:** AC-49 ผ่าน; tests 289/289 (38 files), typecheck และ build ผ่าน; Browser 1440×900: แถบอยู่ระหว่างฉากกับแผงควบคุม ไม่ทับแผง/แถบด่าน แสดง "+0.05 g/ชม. โตตามปกติดี", 900×900 และ 375×812: แถบแนวนอนในแถวการ์ด ไม่ทับแถบด่าน/การ์ดผัก (วัดตำแหน่ง Element); ไม่มี Console error
- **แก้ระหว่างทาง:** มือถือแถบแนวนอนทับแถบสิ่งที่ต้องดู → เลื่อนแถบด่านลงเป็น `top: 300px`

## P36–P37 — วางระบบด่านใหม่ (ผู้ใช้สั่ง 2026-10-20)

> ผู้ใช้ขอวางระบบใหม่ทีละด่าน เริ่มด่าน 1 (คุม Water Refill Pump + Grow Light); ตอบคำถามแล้ว: **มีแสงแดดทุกด่าน (PPFD = แดด + LED)**, "Light stress ของวัน" ใช้ **แสงสะสมเดิม (P30)**, อุปกรณ์ที่ล็อกในด่าน 1 **ปิดสนิท**, น้ำรั่วในด่าน 1 **เติมน้ำชดเชยอย่างเดียว ไม่มีปุ่มซ่อม**

### P36 — แสงแดดในโรงเรือน (ทุกด่าน) ✅
- [x] SPEC § 4.19 + AC-50 (เขียนระหว่างทำ ก่อนปรับสมดุลด่าน — ตั้งใจเขียนก่อนโค้ดแต่ทำ Model ก่อนไปส่วนหนึ่ง)
- [x] sim-core: `cfg.sun` + `sunPpfd()`/`sunFraction()` (`environment/light.ts`); PPFD ต้น = แดด + LED·positionFactor, PAR Sensor = แดด + LED, DLI/แสงสะสม/Light stress/Growth ใช้ค่ารวม; ความร้อนจากแดด 2 °C (พัดลมลดได้); env มี `sunPpfd`; `SimInfo.sunPpfd` สำหรับแสดงผล (ไม่เขียนลง PLC)
- [x] สูตรดูแลเติม LED = (300 − แดด)/4 % ทีละ 5 % → ด่าน 1–4 ยังผ่าน ⭐⭐⭐ (levels tests); Ladder ตัวอย่าง Auto ปรับ D200 ±5 ตาม D102 (270–330)
- [x] เทสต์กลไกเดิมที่สมมติ "LED ปิด = มืด" ใช้ `flatRoomConfig()`/`noSunConfig()` (ไม่มีแดด); ไฟดับ (P23) ตรวจว่าเหลือแสงแดด; เทสต์ใหม่ `sunlight.test.ts` 4 ข้อ
- [x] UI/ข้อความ: ผู้ช่วยดู PPFD จริง (กลางวัน < 200 เพิ่ม LED, > 350 ขณะเปิด LED ให้ลด) แทน "กด 80%"; หน้าปัด PPFD แสดงแดด ☀️; คู่มือ/เหตุผลอุปกรณ์/GAME-GUIDE เปลี่ยนเป็น "เติมไฟให้ PPFD ~300"
- **ผลตรวจ:** AC-50 ผ่าน; tests 293/293 (39 files), typecheck และ build ผ่าน; Browser (3600x, LED 0): 07:30 แดด 86 ผู้ช่วยให้เพิ่ม LED, 10:36 แดด 254 PPFD อยู่ในช่วง ผู้ช่วย "ทุกอย่างดี", หน้าปัดแสดง ☀️; ไม่มี Console error
- **หมายเหตุ:** ด่าน 1 ยังเป็นแบบเดิม (ผู้ช่วยคุมพัดลม ฯลฯ) จนกว่าจะทำ P37

### P37 — ด่าน 1 ใหม่ ✅
- [x] SPEC § 4.20 + AC-51 ก่อน
- [x] `LevelInfo.lockedMode` ('off' ด่าน 1 / 'helper' ด่าน 2–4): `applyFarmHelper(..., 'off')` ปิด Fan/Humidifier/ปุ๋ย/pH Down สนิท (ปั๊มลม ON) และ LabSession ไม่สั่งโดสผู้ช่วยในด่าน 'off'
- [x] `LevelDef.startWaterPct` → `RoundStart.startWaterPct`: ด่าน 1 เริ่มน้ำ 0 % โดยปุ๋ยรองก้นถังเท่ากับ EC เริ่มต้นที่ 85 % (เติมถึงช่วงดีได้ EC ~1.2)
- [x] `ChallengeSpec.leakHours`: ด่าน 1 รั่ว 2–3 ครั้ง 4–6 ชม. หยุดเอง; `ChallengeView.repairable` (false), `repairLeak` → 409, ข้อความเตือน/เริ่มบอกให้เติมน้ำชดเชย; การ์ดเหตุการณ์ไม่มีปุ่มซ่อม
- [x] Auto-pause: ไม่นับค่าที่แดงอยู่แล้วตอนกดเริ่มปลูกจนกว่าจะกลับมาไม่แดง และหยุดเฉพาะค่าที่ผู้เล่นแก้ได้ในด่าน (ด่าน 1 เติมน้ำจากถังว่าง pH ขึ้นหาน้ำประปา ~7.2 จึงไม่ควรหยุดเกม)
- [x] สมดุล: วัดแล้วไม่มีพัดลม บ่ายร้อน ~29 °C โตช้าลงครึ่งหนึ่ง สูตรดูแลถึง 10 g ~วันที่ 8 → **ขยายด่าน 1 เป็น 10 วัน** (เป้า 10 g, งบไฟ 20 kWh); levels tests ⭐⭐⭐ ผ่านทุกด่าน
- [x] ผู้ช่วย: รั่วหยุดเอง → เติมน้ำชดเชย, อุปกรณ์ที่ปิดในด่านบอก "ด่านนี้ไม่มีพัดลม/หมอก/ปุ๋ย/pH Down"; Briefing/คู่มือแสดง "🔒 ปิดไว้ ไม่ใช้ในด่านนี้"; GAME-GUIDE หัวข้อ 2.1 กติกาด่าน 1
- **ผลตรวจ:** AC-51 ผ่าน; tests 297/297 (39 files), typecheck และ build ผ่าน; Browser: Briefing ด่าน 1 ใหม่ (10 วัน, ปิดไว้ 4 อุปกรณ์), เริ่มถัง 0 % เติมแล้วไม่หยุดเกม, Fan OFF แม้ร้อน, ถังรั่วขึ้นเตือนก่อน → รั่ว "เหลือ x ชม." ไม่มีปุ่มซ่อม, `repairLeak` = 409, ผู้ช่วยให้เติมน้ำชดเชย; ไม่มี Console error
- **หมายเหตุ:** ตอนทดสอบเปิดเติมน้ำค้างจนล้น (หัก 89 คะแนน) — lab01 อยู่ระหว่างรอบด่าน 1 วัน 17 (Pause) กด Reset เพื่อเริ่มใหม่

### P38 — ตัดปัจจัยที่ด่านคุมไม่ได้ออกจากผลต่อผัก ✅
- [x] ผู้ใช้ลองด่าน 1 แล้วเห็น "โตช้า" ทั้งที่ทุกอย่างดี (สาเหตุ: อากาศ 28 °C ไม่มีพัดลม) และไม่เห็นด้วยกับการแค่บอกสาเหตุ — สั่งให้ปัจจัยที่ด่านคุมไม่ได้ไม่มีผลเลย (เลือก "ตัดทุกอย่างที่คุมไม่ได้") → SPEC § 4.21 + AC-52 ก่อน
- [x] `LevelInfo.ignoredFactors` (`'temperature' | 'air' | 'nutrient'`): ด่าน 1 ทั้ง 3, ด่าน 2–4 `[]`; `RoundStart.ignoredFactors` → `PlantEnvironment.ignore` ใน `stepPlant`: อุณหภูมิผักใช้ 20 °C (f_temp = 1, ไม่ขยาย Light stress), ออกซิเจนรากไม่ต่ำกว่าระดับดี, Dry/Humid air = 0, Nutrient stress = 0, ความต้องการน้ำใช้ VPD อ้างอิง 1.0 kPa (`cfg.plant.referenceVpdKPa`)
- [x] ผู้ช่วยไม่พูดถึง อุณหภูมิ/อากาศ/EC-pH ในด่านที่ไม่นับ; Briefing/GAME-GUIDE ด่าน 1 บอกว่าสนใจแค่น้ำกับแสง
- [x] สมดุลวัดใหม่ (Seed 1–3): สูตรดูแลถึง 10 g ≤ 5.03 วัน, แดดอย่างเดียวไม่เปิด LED ≥ 7.1 วัน → **ด่าน 1 = 6 วัน** (ต้องคุมไฟจริง, สูตรเหลือเวลา ~16 %)
- [x] เทสต์: P38 ห้องร้อน/แห้ง และ EC/pH สุดขีดในด่าน 1 ผักเท่ากัน (±0.001 g จากจังหวะเติมน้ำ), แสง/น้ำยังมีผล, ด่าน 2 ร้อนยังโตช้า; ผู้ช่วยไม่เตือนปัจจัยที่ไม่นับ; ขยาย timeout เทสต์ 30 วันเป็น 180 s (เกิน 60 s ตอนเครื่องโหลดหนัก)
- **ผลตรวจ:** AC-52 ผ่าน; tests 300/300 (39 files), typecheck และ build ผ่าน; Browser ด่าน 1 (3600x): 13:43 อากาศ 27.9 °C pH 6.78 → ประสิทธิภาพ 0.96 "โตตามปกติดี" ผู้ช่วย "ทุกอย่างดี"; น้ำ 50 % → โตช้าเพราะขาดน้ำ (ถูกต้อง); ไม่มี Console error นอกจาก 409 จากสคริปต์ทดสอบที่สั่งโดสเกินคิว
- **พบระหว่างทาง:** ความร้อนยังรั่วเข้าทางความต้องการน้ำ (VPD) และออกซิเจนในน้ำอุ่น — แก้ใน Spec แล้วแก้โค้ด

### P39 — ด่าน 1 สั้นลง + เก็บเกี่ยวอัตโนมัติ ✅
- [x] ผู้ใช้ (2026-10-21): เวลาปลูกนานน่าเบื่อ → ด่าน 1 เหลือ 3 วัน (เลือก "ลดเป้าน้ำหนัก") และถึงเป้าแล้วหยุดเกมนับคะแนนทันที (เลือก "ทุกด่าน") → SPEC § 4.22 + AC-53 ก่อน
- [x] `CareGame.step`: เมื่อ `canHarvest` → `harvest()` ทันทีใน Step นั้น (won + โบนัส/ดาว, Event game.won); `LabSession` หยุดเวลาเมื่อได้ Event game.won/game.over (เดิมหยุดเฉพาะตอนกดเก็บเกี่ยว)
- [x] วัดด่าน 1 (Seed 1–5): สูตรดูแล ต้นเล็กสุด ≥ 6.89 g ที่ 2.55 วัน, แดดอย่างเดียว ≤ 6.46 g ที่ 3 วัน → **เป้า 6.8 g ใน 3 วัน**
- [x] เทสต์ที่เคยกดเก็บเกี่ยวเองปรับเป็นเก็บเกี่ยวอัตโนมัติ (CareGame/gameFlow/server gameFlow/levels); ข้อความผู้ช่วย/คู่มือ/GAME-GUIDE บอกว่าเก็บเกี่ยวอัตโนมัติ
- **ผลตรวจ:** AC-53 ผ่าน; tests 300/300 (39 files), typecheck และ build ผ่าน; Browser (3600x, สูตรดูแล): เก็บเกี่ยวอัตโนมัติวันที่ 2.32 ⭐⭐⭐ คะแนน 1174 (โบนัส 490), เวลาหยุด, หน้าผ่านด่านเด้ง; ไม่มี Console error (นอกจาก WebSocket ตอน Dev server รีสตาร์ท)
- **หมายเหตุ:** ทดสอบแล้วชนะด่าน 1 ใน lab01 → ด่าน 2 ปลดล็อกใน Memory ของ Server (หายเมื่อรีสตาร์ท); รีเซ็ต lab01 เป็นด่าน 1 รอบใหม่ (60x, หยุดอัตโนมัติเปิด) ไว้ให้ผู้ใช้ลองแล้ว

### P40 — ปุ่ม Speed เหลือ 3 ปุ่ม ✅
- [x] ผู้ใช้ (2026-10-21): 1x/60x/360x/1440x/3600x เยอะจนสับสน → 1x (เริ่ม/ปรับสภาพแวดล้อม), 144x (เล่นปกติ), 1440x (ทดสอบ) → SPEC § 4.23 + AC-54 ก่อน
- [x] เพิ่ม Speed 144 ใน `SIM_SPEEDS`/`SPEED_VALUES`/zod; `UI_SPEEDS = [1, 144, 1440]` ใน shared; `SimControls` แสดง 3 ปุ่มพร้อม Tooltip และป้าย "ทดสอบ" ที่ 1440x; Server ยังรับ 60/360/3600 ให้ Test/Tools เดิม
- [x] GAME-GUIDE: ขั้นเริ่มเล่นและตารางความเร็ว (1x +0.1 %, 144x +12 %, 1440x ล้นถัง) ต่อ 1 วินาทีจริงของสวิตช์เติมน้ำ
- **ผลตรวจ:** AC-54 ผ่าน; tests 300/300 (39 files), typecheck และ build ผ่าน; Browser: แถบ Speed มี 1x/144x/1440x ทดสอบ, กด 144x → Server speed 144; ไม่มี Console error (นอกจาก WebSocket ตอน Dev server รีสตาร์ท); ตั้ง lab01 กลับ 1x ไว้ให้ผู้ใช้

### P41 — Mascot แกล้งทำถังรั่ว (ด่าน 1) ✅
- [x] ผู้ใช้ (2026-10-21): Mascot AP LAB วิ่งเข้ามาทำถังรั่วแล้ววิ่งออก ไม่เตือนล่วงหน้า รั่ว 2–4 ชม. (เลือก "เฉพาะด่าน 1") → SPEC § 4.24 + AC-55 ก่อน
- [x] พบว่าด่าน 3 วันเจอรั่วแค่ 0–1 ครั้ง (ช่วงวัน 1–6 ห่าง 2 วัน) → ผู้ใช้กำหนดตารางใหม่: วันแรก 1 ครั้ง 3 ชม., วันที่สอง 3 ครั้ง 2–3 ชม. (`leakDays`) — แก้ Spec ก่อน
- [x] sim-core: `ChallengeSpec.surprise` + `leakDays`, ประกาศ `challenge.start` หลัง Mascot ออก, `mascotProgress()`, `totalLeakLph`
- [x] Snapshot `mascot` + `tank.leakLph`; Sprite Mascot (ตัดพื้นหลัง) ใน `apps/web/public/mascot/` + `scene/Mascot.tsx` + น้ำหยด; คู่มือ/GAME-GUIDE/คำอธิบายด่าน 1 พูดถึง Mascot
- [x] เทสต์: ตารางรั่วด่าน 1 (Seed 1–8: วัน 0 ×1 3 ชม., วัน 1 ×3 2–3 ชม. ไม่ทับกัน), surprise ไม่มี warning/การ์ดก่อน Mascot ออก, ด่านอื่นยังเตือน
- **ผลตรวจ:** AC-55 ผ่าน; tests 302/302 (39 files), typecheck และ build ผ่าน; Browser (lab01): Mascot วิ่งตามทางเดินหินหันซ้าย → ท่าดีใจหน้าถังตอน progress 0.5 (leakLph 1.5, ยังไม่มีการ์ด) → ออก แล้วการ์ด "💧 ถังรั่ว … ~3 ชม." + หยุดอัตโนมัติ; Console มีแค่ WebSocket ตอน Dev server รีสตาร์ท
- **หมายเหตุ:** เทสต์ยาวบางข้อ (AC-05, m2Acceptance) เคยเกิน timeout 5 s ตอนรันพร้อม Dev server/Browser — รันเดี่ยวและรันซ้ำผ่าน; รีเซ็ต lab01 เป็นด่าน 1 พร้อมเล่น (1x, หยุดอัตโนมัติเปิด)

### P42 — ด่าน 1 เล่นที่ 720x + แจ้งน้ำต่ำกว่า 65 % ✅
- [x] ผู้ใช้ (2026-10-21): ผู้ช่วยไม่ต้องหยุดตอนรั่ว แจ้งเมื่อน้ำ < 65; 144x ช้าเกิน ปรับเกมให้เหมาะกับ 720x เฉพาะด่าน 1 → SPEC § 4.25 + AC-56 ก่อน
- [x] `LevelInfo.waterPausePct`/`playSpeed`, `LevelDef.cfg` → `RoundStart.cfg` (`mergeConfig`, `Simulation.cfg` เป็นค่าของรอบ); Speed 720
- [x] LabSession: ด่านที่มี `waterPausePct` ไม่หยุดตอนเหตุการณ์, หยุดเมื่อน้ำ < 65 % แล้วติดใหม่เมื่อกลับ ≥ 65 %; SimControls ปุ่ม `uiSpeeds(level)`; คู่มือ/GAME-GUIDE
- [x] เทสต์: Config ของด่านใช้เฉพาะรอบ (ปั๊ม 10 นาที = 4 L), ด่าน 1 ไม่หยุดตอนรั่ว/หยุดเมื่อน้ำต่ำ/หยุดใหม่หลังเติม, ด่าน 4 ยัง 144x ปั๊มเดิม
- **ผลตรวจ:** AC-56 ผ่าน; tests 305/305 (39 files), typecheck และ build ผ่าน; Browser (lab01, 720x): ปุ่ม 1x/720x/1440x ทดสอบ, สวิตช์เติมน้ำ 11.9 %/วินาทีจริง, Mascot มา → การ์ดถังรั่วขึ้นโดยเกมไม่หยุด, วันที่สองน้ำ 64.9 % → "💧 น้ำเหลือ … ต่ำกว่า 65%" หยุดเกม (แก้ข้อความให้ปัดลงหลังเห็น "65% ต่ำกว่า 65%"); Console มีแค่ WebSocket ตอน Dev server รีสตาร์ท; รีเซ็ต lab01 พร้อมเล่น 1x

### P43 — ปรับด่าน 1 ตามที่ผู้ใช้ลองเล่น (5 ข้อ) ✅
- [x] ผู้ใช้ (2026-10-21): การ์ด Air Pump ทับ HUD, น้ำ < 65 ไม่ต้องหยุดเกม, LED เป็น Slider 0–100, รั่วแรง/บ่อยขึ้น, 5 วัน → SPEC § 4.26 + AC-57
- [x] ด่าน 1: 5 วัน, รั่ว 3 L/h (`cfg.challenges.leakLph`), วันแรก 2 ครั้ง วันละ 4 ครั้ง; วัด Seed 1–5: สูตรดูแล ต้นเล็กสุด ≥ 8.89 g ที่ 4.25 วัน (ไฟ 4.2 kWh), แดดอย่างเดียว ≤ 7.97 g ที่ 5 วัน → **เป้า 8.8 g**, งบไฟ 35 kWh
- [x] `waterPausePct` → `waterAlertPct`; Snapshot `waterAlert` + `WaterAlertBanner` (ไม่หยุดเกม), Event `tank.low_water`; LED Slider 0–100 ทุกโหมด (step 1); DeviceInfo มุมซ้ายล่าง; คำอธิบาย Refill Pump ไม่ระบุ 2 L/min ตายตัว
- [x] เทสต์: ตารางรั่ว 18 ครั้ง ไม่ทับกัน, แถบน้ำต่ำขึ้น/หาย/ขึ้นใหม่ไม่หยุดเกม, ด่าน 1 เป้า/เวลาใหม่, สูตรดูแลผ่าน ⭐⭐⭐
- **ผลตรวจ:** AC-57 ผ่าน; tests 305/305 (39 files), typecheck และ build ผ่าน; Browser (1280×800): แถบ "💧 น้ำเหลือ 64% ต่ำกว่า 65%" ขึ้นกลางฉากโดยเกมไม่หยุด, Slider LED กดแล้วลูกศร → Server 53 %, การ์ด Water Refill Pump อยู่มุมซ้ายล่างไม่ทับ HUD, เป้า 8.8 g / 5 วัน; Console มีแค่ WebSocket ตอน Dev server รีสตาร์ท; รีเซ็ต lab01 พร้อมเล่น 1x

### P44 — ด่าน 2 ใหม่ (นำของด่าน 1 มาใช้) ✅
- [x] ผู้ใช้ (2026-10-22): ทดสอบด่าน 1 เสร็จ ให้นำสิ่งที่พัฒนามาใช้กับด่าน 2; เลือก นับ น้ำ+แสง+EC, Mascot รั่วน้อยลง, 5 วัน → SPEC § 4.27 + AC-58
- [x] `PlantFactor 'ph'` (ใช้ pH ที่เหมาะ คิด Nutrient stress จาก EC); ด่าน 2: lockedMode off, 720x, `cfg` ปั๊ม 0.4 L/min โดส 600 s, ปุ๋ย 0.01 L/min โดส 150 s, EC เริ่ม 0.6, รั่ว 3 L/h วันละ 2 ครั้ง (surprise); `Simulation.setEc()` สำหรับเทสต์
- [x] `waterAlert` → `alerts: string[]` (น้ำ < 65 % + EC นอก 0.8–1.6 เมื่อคุมปุ๋ย), Event `tank.ec_alert`; ด่านที่มี `waterAlertPct` ไม่หยุดเกมอัตโนมัติเลย
- [x] วัด Seed 1–5: สูตรดูแลต้นเล็กสุดถึง 24 g ที่ ~4.05 วัน (ไฟ 4.1 kWh); ไม่ใส่ปุ๋ย EC จางเหลือ ~0.2 → ≤ 20.2 g; ไม่เปิด LED 21.0 g ที่ 5 วัน → **เป้า 24 g**, งบไฟ 35 kWh; คู่มือในเกม/GAME-GUIDE § 2.2
- [x] เทสต์: ตารางรั่วด่าน 2, pH ไม่มีผล/EC มีผล, ไม่ใส่ปุ๋ยแพ้ timeout, แถบ EC ตั้งแต่เริ่มไม่หยุดเกม/หายเมื่อใส่ปุ๋ย/เตือนเข้มเกิน; ย้ายเทสต์ที่อาศัยด่าน 2 แบบเดิม (ร้อนโตช้า, ผู้ช่วย pH Down) ไปด่าน 3
- **ผลตรวจ:** AC-58 ผ่าน; tests 309/309 (39 files), typecheck และ build ผ่าน; Browser: เล่นด่าน 1 ด้วยสคริปต์ที่ 1440x ชนะ ⭐⭐⭐ → ด่าน 2 ปลดล็อก; ด่าน 2 ปุ่ม 1x/720x/1440x, เริ่มน้ำ 85 % EC 0.61, แถบ "🧪 EC 0.60 ต่ำ" ไม่หยุดเกม, ใส่ปุ๋ย 4 โดส → EC 1.18 แถบหาย, pH Down ล็อก; Console: WebSocket ตอนรีสตาร์ท และ 500 ของ Vite HMR ช่วงไฟล์ ChallengeCard แก้ไม่เสร็จ (หายหลังแก้)
- **หมายเหตุ:** lab01 ชนะด่าน 1 แล้ว (ด่าน 2 ปลดล็อกใน Memory ของ Server — หายเมื่อรีสตาร์ท Server) และตั้งไว้ที่ด่าน 2 พร้อมเล่น 1x

### P45 — ผักหลับ 😴 / เหนื่อย 🥵 ตอนกลางคืน ✅
- [x] ผู้ใช้ (2026-10-22): กลางคืนให้ผักหลับ ให้แสงตอนหลับให้เหนื่อย → SPEC § 4.28 + AC-59 (ภาพอย่างเดียว)
- [x] `plantMood(p, dead, minuteOfDay)`: กลางคืนโดนแสง ≥ 10 → 🥵, มืดและ happy/ok → 😴, 😟/😵/💀 คงเดิม; ป้าย 3D + หัวแผงต้นผัก (Tooltip `NIGHT_MOOD_LABEL`); ข้อความผู้ช่วยกลางคืนเปิดไฟเป็น 🥵 ระดับ warn; GAME-GUIDE กิจวัตรข้อ 6
- [x] เทสต์: plantMood กลางคืน/กลางวัน/ขอบ 06:00 และ 22:00, ผู้ช่วย 🥵
- **ผลตรวจ:** AC-59 ผ่าน; tests 310/310 (39 files), typecheck และ build ผ่าน; Browser (ด่าน 1, 1440x): 22:31 ไฟปิด → 😴 ทั้ง 6 ต้น Tooltip "ผักกำลังหลับ", เปิด LED 50 % ตอนตี 4 → PPFD 170–200 ป้ายเป็น 🥵 ทั้ง 6 ต้น, ผู้ช่วยขึ้นข้อความ 🥵; Console ไม่มี Error ใหม่
- **หมายเหตุ:** Server รีสตาร์ทหลังแก้ `shared` → lab01 กลับด่าน 1 (ด่าน 2 ล็อก) จึงเล่นด่าน 1 ให้ชนะใหม่แล้วตั้งด่าน 2 พร้อมเล่น

### P46 — ด่าน 3 ใหม่ (Mascot พาคลื่นความร้อน/อากาศแห้ง) ✅
- [x] ผู้ใช้ (2026-10-22): เล่นด่าน 2 โอเค → พัฒนาด่าน 3; เลือก นับ น้ำ+แสง+EC+อุณหภูมิ+อากาศ, 5 วัน, รั่วน้อยลง, ร้อน+แห้งที่ Mascot พามา ไม่เตือน มีแถบเตือน → SPEC § 4.29 + AC-60
- [x] `leakDays` → `ChallengeSpec.days` (มี `kind`), `planDays` เรียงตามเวลา; `mascotState()` ทุกชนิด surprise → Snapshot `mascot: { progress, kind }`
- [x] แถบเตือนเป็นตาราง `RANGE_ALERTS` (EC/อุณหภูมิ > 25 °C/VPD แห้ง-ชื้นจัด แสดง VPD); Mascot ถือ 🔥/🌵 (`CanvasTexture` จาก Emoji) ชูแล้วปล่อยที่ progress 0.5
- [x] ด่าน 3: lockedMode off, 720x, `ignoredFactors ['ph']`, cfg เหมือนด่าน 2 (EC เริ่มปกติ), ตาราง 9 เหตุการณ์ (รั่ว 5, ร้อน 2, แห้ง 2); วัด Seed 1–5: สูตรดูแลต้นเล็กสุด ≈ 40.8 g ที่ 4.25 วัน (ไฟ 6.2 kWh), ไม่ใช้พัดลม/หมอก ≤ 39.5 g, ไม่เปิด LED 35.8 g → **เป้า 40 g**, งบไฟ 35 kWh; คู่มือในเกม/GAME-GUIDE § 2.3
- [x] เทสต์: ตารางด่าน 3 (ชนิด/วัน/Mascot ไม่ซ้อน), คลื่นความร้อน surprise มี Mascot kind heatWave และร้อนขึ้น, แถบร้อนไม่หยุดเกม/ด่าน 2 ไม่เตือนอากาศ; ย้ายเทสต์ Auto-pause เหตุการณ์ไปด่าน 4, เทสต์ผู้ช่วย pH Down เป็น "ไม่โดสในด่านที่ล็อกปิด"; เพิ่ม timeout 30 s ให้เทสต์ยาว 5 ข้อที่ล้มเพราะเครื่องโหลด
- **ผลตรวจ:** AC-60 ผ่าน; tests 312/312 (39 files), typecheck และ build ผ่าน; Browser: สคริปต์ชนะด่าน 1–2 ⭐⭐⭐ → ด่าน 3 วันที่ 2 Mascot ถือ 🔥 วิ่งมา (ไม่มีการ์ด) → หลัง Mascot ออก การ์ด "🔥 คลื่นความร้อน" active ห้อง 30.5→31.5 °C, แถบเตือน EC เข้มเกิน/ร้อน/อากาศแห้ง ขึ้นโดยเกมไม่หยุด; Console มีแค่ WebSocket ตอน Dev server รีสตาร์ท
- **พบระหว่างทาง:** แถบ "อากาศแห้ง (RH 59%)" สับสนเพราะ RH อยู่ในช่วงดีแต่ร้อนจน VPD สูง → เปลี่ยนเป็นแสดง VPD; ช่วงท้ายด่าน 3 ผักใหญ่ดื่มน้ำมาก EC ขึ้นเกิน 1.6 ได้ (แถบเตือนให้เติมน้ำเจือจาง)
- **หมายเหตุ:** แก้ `apps/server`/`shared` ทำให้ Dev server รีสตาร์ทและด่านที่ปลดล็อกหาย — เล่นด่าน 1–2 ด้วยสคริปต์ใหม่แล้วตั้งด่าน 3 พร้อมเล่น 1x

### P47 — ปลดล็อกทุกด่านสำหรับผู้พัฒนา ✅
- [x] ผู้ใช้ (2026-10-22): "ปลดล็อกทุกด่านสำหรับผู้พัฒนา" → SPEC § 4.30 + AC-61
- [x] `UNLOCK_ALL_LEVELS` (`config.ts` `bool()`, ค่าเริ่ม = `npm_lifecycle_event === 'dev'`) → `LabManager` → `LabSessionOptions.unlockAllLevels`; Snapshot `devUnlockAll` + ป้าย "🔓 โหมดผู้พัฒนา" ในหน้าเลือกด่าน; `.env.example`
- [x] เทสต์: ปลดล็อกทุกด่าน/เลือกด่าน 4 ได้/คงหลัง Reset, ค่าเริ่มล็อก 409; loadConfig dev/start/override/ค่าผิด
- **ผลตรวจ:** AC-61 ผ่าน; tests 314/314 (39 files), typecheck และ build ผ่าน; Browser: หลัง Dev server รีสตาร์ท `devUnlockAll: true` ด่าน 1–4 ปลดล็อก, หน้าเลือกด่านมีป้ายโหมดผู้พัฒนา, ตั้ง lab01 ด่าน 3 พร้อมเล่น 1x; Console ไม่มี Error ใหม่

### P48 — พัดลม D201 + สมดุลอากาศ + ปุ๋ย A+B + Mascot ปิดไฟ ✅
- [x] ผู้ใช้ (2026-10-23): รวมปุ๋ย A+B, พัดลมเป็น Slider คุมได้ทุกสถานการณ์, หมอกใช้ได้จริง, Mascot ปิด Power Meter (ด่าน 2/3/4 = 2/4/8 ครั้ง); เลือก D201 และไฟดับ 1–2 ชม. → SPEC § 4.31 + AC-62
- [x] `ActuatorCommands.fanPct` + `FAN_COMMAND_REGISTER` D201 ทุกชั้น: Mock PLC (`setManualFan`, อ่าน/Clamp D201, Auto program D201 100/0), Fail-safe 0, คำสั่ง `setManualFan` (409 ถ้าด่านไม่ปลดล็อกพัดลม), Event log `Ventilation Fan Speed (D201): N%`, `sameCommands` รวม fanPct (ไม่งั้นเปลี่ยนแค่พัดลมจะไม่อัปเดต), พลังงาน 15 W × %, ใบพัดหมุนตาม %; DEVICE-MAP/README
- [x] Model อากาศ: `T_eq = T_room + H·(1 − 0.7f) − 9f` (`cfg.air.fanCoolingC` = 9 °C); หมอกคงค่าเดิม (วัดแล้วเปิด/ปิดได้ผลทุกสถานการณ์) — ตารางสถานการณ์ (LED 40 % เที่ยง/คลื่นความร้อน/แห้ง/ร้อน+แห้ง/เช้า LED 80 %/กลางคืน/กลางคืนแห้ง) ทุกแถวมีค่าพัดลม % + หมอก ที่ได้ 18–25 °C และอากาศเหมาะสม: เที่ยง 50–90 %, คลื่นความร้อน 90–100 %, แห้ง 50–100 % (มี/ไม่มีหมอก), ร้อน+แห้ง 90–100 %, เช้า 40–80 %, กลางคืน 0–40 %
- [x] แผงควบคุม: Slider พัดลม (D201) แทนสวิตช์ M100, สวิตช์ "Nutrient Pump A+B" (M103+M104) แทนสองแถว
- [x] `ScheduledDay.surprise`, `ChallengeSpec.extraDays` (รวมกับเหตุการณ์สุ่ม); Mascot ไฟดับวิ่งไป Power Meter (`METER_PATH`); ด่าน 2 ไฟดับวันที่ 2, 4 · ด่าน 3 วันที่ 1, 2, 4, 5 · ด่าน 4 ทุก ~4 วัน 8 ครั้ง; `outageHours` [1, 2] ผ่าน `LevelDef.cfg`
- [x] วัดสมดุล Seed 1–5: ด่าน 2 เท่าเดิม (สูตรดูแล 24 g ที่ ~4.05 วัน, ไม่ใส่ปุ๋ย ≤ 20.2, ไม่เปิด LED 21.0) คงเป้า 24 g; ด่าน 3 สูตรดูแล 44.9 g ที่ 4.25 วัน, ไม่ใช้พัดลม/หมอก ≤ 39.3, ไม่เปิด LED 39.3 → **เป้า 44 g** (เดิม 40)
- [x] เทสต์: ตารางคุมได้ทุกสถานการณ์ (9 ข้อ), D201 Clamp/Fail-safe/Auto, ไฟดับ surprise มี Mascot และดับจริง, ตารางไฟดับด่าน 2–4, เทสต์เดิมที่ระบุ "พัดลมเย็นไม่ต่ำกว่าห้อง" ปรับตาม Model ใหม่
- **ผลตรวจ:** AC-62 ผ่าน; tests 326/326 (40 files), typecheck และ build ผ่าน; Browser (ด่าน 3): Slider พัดลม → D201 5 % พร้อม Event log, สวิตช์ A+B → M103/M104 ON พร้อมกัน, 1440x Mascot วิ่งไปข้าง Power Meter แล้วการ์ด "⚡ ไฟดับ" active ทุกอุปกรณ์ 0 W; แก้ข้อความแถบเตือนเป็น "เร่ง/หรี่ พัดลม"; Console ไม่มี Error ใหม่หลังโหลดหน้าใหม่ (มี HMR error ระหว่างแก้ไฟล์ค้าง); lab01 ด่าน 3 พร้อมเล่น 1x

### P49 — พัดลมทำให้อากาศแห้งลง ✅
- [x] ผู้ใช้ (2026-10-23): ให้การเปิดพัดลมทำให้แห้งลง → SPEC § 4.32 + AC-63; วัดค่าก่อน (D_fan 12–20, หมอก 25–35, L 0.3–0.6) → เลือก D 15 / หมอก 30 / L 0.3 (ชุดเดียวที่ RH ลดชัดและคุมได้ทุกสถานการณ์)
- [x] `stepAir`: `− fanDryingPct·f` (15 %) และ `rhPerDegC` ใช้เฉพาะตอนร้อนกว่าห้อง; หมอก `humidifierGainPct` 30, `fanHumidityLoss` 0.3
- [x] เทสต์: พัดลม 100 % ทำให้ RH ลด ≥ 6 จุดทั้ง 7 สถานการณ์ (เช้า LED 80 % ลดน้อยสุด ~6.5), ร้อน + แห้งพัดลมอย่างเดียวไม่พอ ต้องคู่หมอก, คุมได้ทุกสถานการณ์เหมือนเดิม; ปรับค่าที่คาดของหมอกล้วน 90 → 95 %
- [x] วัดด่าน 3 ซ้ำ (Seed 1–5): สูตรดูแล 44.9 g ที่ 4.25 วัน, ไม่ใช้พัดลม/หมอก ≤ 39.3, ไม่เปิด LED 39.3 — เท่าเดิม คงเป้า 44 g; คำอธิบายพัดลมในเกม/คู่มือ/GAME-GUIDE เปลี่ยนจาก Cooling pad เป็น "ระบายอากาศ ทำให้แห้งลง"
- **ผลตรวจ:** AC-63 ผ่าน; tests 334/334 (40 files), typecheck และ build ผ่าน; Browser (ด่าน 3, 720x): พัดลม 0 % → 26.0 °C RH 58 %, 100 % → 16.1 °C RH 45 %, เปิดหมอกเพิ่ม → RH 65 %; Console ไม่มี Error ใหม่; lab01 ด่าน 3 พร้อมเล่น 1x

### P50 — เวอร์ชันเล่นในเบราว์เซอร์ (Demo) สำหรับให้คนอื่นทดสอบ ✅
- [x] ผู้ใช้ (2026-10-25): Deploy ให้คนอื่นทดสอบกลไกเกมกับ Mock PLC; เลือก "เล่นในเบราว์เซอร์" ปลดล็อก 4 ด่าน → SPEC § 4.33 + AC-64
- [x] `apps/web/src/demo/localServer.ts`: `LabManager` เดิม (1 Lab, Mock Manual, `unlockAllLevels`) + `localFetch` (เส้นทางเดียวกับ `api/routes.ts`) + `LocalSocket` (ข้อความเดียวกับ `api/ws.ts`); `demo/mode.ts` (`DEMO`, `apiFetch`) — `api.ts` ใช้ `apiFetch`, `wsClient.ts` ใช้ `LocalSocket` เมื่อ Demo (โหลดแบบ dynamic import)
- [x] `npm run build:demo` → `apps/web/dist-demo/` (`vite --mode demo`: `base './'`, `VITE_DEMO=1`); Mascot/favicon ผ่าน `BASE_URL`; ป้าย "🧪 Demo" ที่หัวจอและหน้าเลือกด่าน; `.gitignore` dist-demo; launch config `green-oak-demo` (vite preview 4174)
- [x] เทสต์ `apps/web/test/localServer.test.ts`: scenarios/snapshot (ปลดล็อกทุกด่าน)/history header, คำสั่ง 200/400/409 ตามกฎ LabSession, LocalSocket hello/snapshot/pong
- **ผลตรวจ:** AC-64 ผ่าน; tests 337/337 (41 files), typecheck, build และ build:demo ผ่าน; Browser (dist-demo ผ่าน vite preview): ไม่มีคำขอ `/api` เลย ไม่มี Console error, ด่าน 1 เริ่มปลูก/1440x เวลาเดิน, เลือกด่าน 3 ได้, โดสเติมน้ำ/Slider พัดลม, ถังรั่วและไฟดับ (Mascot) เกิดและจบตามตาราง; Bundle ไม่เรียกไฟล์ภายนอก
- **Publish:** เดิม Publish เป็น Artifact บน claude.ai — **ลบแล้วใน P51** เปลี่ยนเป็น GitHub Pages
- **หมายเหตุ:** Build ปกติยังมี chunk `localServer` ติดไปด้วย (ไม่ถูกโหลดถ้าไม่ใช่ Demo); อัปเดต Demo = `npm run build:demo` แล้ว Publish ไฟล์ใน dist-demo ซ้ำที่ลิงก์เดิม (ชื่อไฟล์ assets เปลี่ยนตาม hash)

### P51 — ขึ้น GitHub + GitHub Pages Demo ✅
- [x] ผู้ใช้ (2026-10-25): เอาลง GitHub แทน Artifact; เลือก Public `green-oak-plant-lab` + Pages, ลบ Artifact → SPEC § 4.34 + AC-65
- [x] ตรวจความลับก่อน push (ไม่มี .env/คีย์/โทเคนใน repo)
- [x] Workflow `.github/workflows/pages.yml` (npm ci → typecheck → build:demo → deploy-pages), README ลิงก์ Demo
- [x] `gh repo create aplab-workshop/green-oak-plant-lab --public` + push main และ tag `m1`; เปิด Pages (`build_type=workflow`)
- **ผลตรวจ:** AC-65 ผ่าน; Workflow run 40177388788 สำเร็จ (build + deploy); https://aplab-workshop.github.io/green-oak-plant-lab/ เปิดเกมได้ ป้าย Demo, Mascot sprite 200, เริ่มปลูก + 1440x เวลาเดิน ไม่มี Console error; ลบ Artifact claude.ai แล้ว
- **หมายเหตุ:** Actions เตือน Node 20 deprecated ใน action v4 (ยังทำงาน) และ ubuntu-latest จะย้ายเป็น Ubuntu 26 — ไม่กระทบตอนนี้; อีเมลผู้ commit อยู่ใน history สาธารณะ

### P52 — หน้า Home / Main Menu ✅
- [x] ผู้ใช้ (2026-11-24): หน้า Home Overlay บนฉาก 3D สไตล์ Code Market โทนขาว-เขียว ปุ่ม Play + คู่มือการปลูก → SPEC § 4.35 + AC-66
- [x] `app/HomeScreen.tsx` (ชื่อเกมกล่องเขียวเข้ม + คำโปรย, ปุ่ม Play / คู่มือการปลูก), `App` เริ่มที่ `home` แล้ว Play เข้า HUD; `PlantView home` = ฉาก 3D อย่างเดียว (ไม่มีป้ายผัก/การ์ดอุปกรณ์/แถบเครื่องมือ/คำแนะนำ), `Scene3D home` ปิด Orbit + `HomeViewOffset` (`camera.setViewOffset` เลื่อนภาพขวา 20 % ของความกว้าง; จอ < 700 px เลื่อนลง 18 %); `DetailDialog` แยกเป็นไฟล์ใช้ร่วม; `GuidePanel initialTab`; CSS `.home-*` (Hover ยกขึ้น 2 px + เปลี่ยนสี, Active กดลง, Focus ring)
- **ผลตรวจ:** AC-66 ผ่าน; tests 337/337 (41 files), typecheck, build และ build:demo ผ่าน; Browser 1280×760: หน้า Home ไม่มี HUD/Header/Dock โรงเรือนเยื้องขวา, Hover ปุ่มรอง → พื้นเขียวอ่อน + ยก 2 px, คู่มือการปลูกเปิด Modal แท็บ "ทำอะไรตอนไหน" ปิด X กลับ Home, Play → HUD + หน้าภารกิจก่อนเริ่มปลูก; 375×812 เมนูอยู่บน ฉากเลื่อนลง; Console มีเฉพาะ HMR error ระหว่างแก้ไฟล์ค้าง (ไม่เกิดหลังโหลดใหม่)
- **หมายเหตุ:** ฝั่ง Web ยังไม่มีชุดเทสต์ Component (ไม่มี jsdom/testing-library) จึงตรวจหน้า Home ผ่าน Browser; ยังไม่มีปุ่มกลับหน้า Home จาก HUD (ไม่ได้ขอ) — รีเฟรชหน้าเพื่อกลับ

### P53 — หน้า Home มีชีวิตชีวา (กล้องหมุน) ✅
- [x] ผู้ใช้ (2026-11-24): ให้หน้า Home หมุน ๆ มีชีวิตชีวา → SPEC § 4.36 + AC-67 (ข้อยกเว้นเฉพาะกล้องหน้า Home)
- [x] `Controls home`: หมุนกล้องรอบ Target เองใน `useFrame` ตาม dt (1 รอบ/50 วินาที) — ไม่ใช้ `autoRotate` ของ OrbitControls เพราะหมุนต่อเฟรม (Browser ทดสอบได้ 12 fps หมุนช้า 5 เท่า) และ drei เรียก `update()` เฉพาะตอน `enabled` จึงเปิด Controls ไว้แต่ปิด Rotate/Zoom/Pan ด้วยมือ; `Ambience home` แสงกลางวันเต็ม; `prefers-reduced-motion` ไม่หมุน
- **ผลตรวจ:** AC-67 ผ่าน; tests 337/337 (41 files), typecheck, build และ build:demo ผ่าน; Browser 1280×760: ฉากสว่างแบบกลางวัน, 6 วินาทีหมุน ~40°, มุมต่าง ๆ โรงเรือนอยู่ฝั่งขวาไม่บังเมนู (View offset ทำงานต่อระหว่างหมุน), Play → HUD กล้องนิ่งมุมปกติและ Day/Night ตามเวลาจำลอง; ไม่มี Console error ใหม่

### P54 — หน้า Home ฉากนิ่ง + Mascot ทักทาย (แทนกล้องหมุน) ✅
- [x] ผู้ใช้ (2026-11-24): กล้องหมุนกระตุก ไม่เหมือนเกม ให้เสนอหน้าแรกที่เหมาะ → เสนอ 3 แบบ ผู้ใช้เลือก "ฉากนิ่ง + Mascot ทักทาย" → SPEC § 4.37 + AC-68
- [x] ลบการหมุนกล้องใน `Scene3D` (`Controls home` → `enabled={!home}`), คง `Ambience home` แสงกลางวัน; `public/mascot/wave.png` (331×520 ตัดพื้นขาว/ช่องอะตอม/เงาพื้นจาก `6-edited-v2.png`); `HomeScreen` แถว `.home-actions` ปุ่ม + Mascot; CSS keyframes เด้ง −12 px + squash เล็กน้อย 2.4 s และเงาพื้นหดตาม; reduced-motion นิ่ง; จอ < 700 px ซ่อน Mascot
- **ผลตรวจ:** AC-68 ผ่าน; tests 337/337 (41 files), typecheck, build และ build:demo ผ่าน; Browser 1280×760: ฉากนิ่ง แสงกลางวัน โรงเรือนขวา, Mascot โบกมือข้างปุ่ม เด้ง 0 → −12 → 0 px ต่อเนื่อง, ไม่มี Console error; 375×812 Mascot ซ่อน ปุ่มกว้าง 320 px

## Milestone W — บัญชีผู้เล่น + รหัสเชิญ + บันทึกคะแนน + Log (ผู้ใช้อนุมัติ 2026-11-24)

เป้าหมาย: เกมบน GitHub Pages ต้อง **Login ก่อนเล่น**; สมัครด้วย **ID + Password + รหัสเชิญ** ที่ครูสร้าง (รหัสหนึ่งสมัครได้ไม่เกิน N ID); บันทึก**คะแนน/ดาวรายด่าน** และ **Log การปรับอุปกรณ์ตลอดรอบ** ให้ครูดาวน์โหลดเป็น **CSV** แยกตามรหัสเชิญได้

### การตัดสินใจ (ผู้ใช้ตอบ 2026-11-24)
| # | เรื่อง | ผล |
|---|---|---|
| D1 | Backend | **Server ของเรา (Fastify) ขึ้น Cloud** — ไม่ใช้ Supabase |
| D2 | กันโกง | **ตรวจความสมเหตุสมผล** อย่างเดียว (ไม่ Replay) + Log ช่วยครูตรวจย้อนหลัง |
| D4 | รหัสเชิญ | จำกัด**จำนวน**อย่างเดียว (ไม่มีวันหมดอายุ/ห้อง) — แต่**คะแนนและ Log แยกตามรหัสเชิญได้** (ผู้เล่นผูกกับรหัสที่ใช้สมัคร) |
| D5 | ตารางอันดับ | **ทุกคนเห็น** (กรองตามรหัสเชิญได้) |
| D6 | Guest | ~~ต้อง Login ก่อนเล่น~~ → **แก้ 2026-11-24 (P56): Login หรือเล่นแบบ Guest ได้ — Guest ไม่บันทึกอะไรเลย** |
| D8 | ที่รัน Server + ฐานข้อมูล | **Render (Free) รัน Server + Neon (Free) Postgres**, Region Singapore — ผู้ใช้สมัครเอง; ถ้าการหลับเป็นปัญหาย้ายไป Railway Hobby (~$5/เดือน) |
| D9 | อายุ Log | **ไม่หมดอายุอัตโนมัติ** — เก็บจนครูลบเอง (ลบรายรหัสเชิญ/รายผู้เล่นได้ใน W3) |

**หมายเหตุ D8 (เลือก 2026-11-24):** Render Free หลับหลังไม่มีคนใช้ 15 นาที ตื่นราว 1 นาที (ครูเปิดหน้าเกมก่อนคาบ); **ไม่ใช้ Postgres ฟรีของ Render** (หมดอายุ 30 วัน ไม่มีสำรอง) → ใช้ Neon Free (1 GB/โปรเจกต์ ไม่หมดอายุ; Log ~20 KB/รอบ เก็บได้หลายหมื่นรอบ, เต็มแล้วเขียนเพิ่มไม่ได้แต่ข้อมูลเดิมไม่หาย); ตัวเลขจากแหล่งปี 2026 ต้องตรวจหน้าราคาจริงตอนสมัคร

**หมายเหตุเดิม:** ไม่ต้องซื้อเครื่องจริง ใช้บริการ Cloud ที่รัน Node.js จาก GitHub (เช่น Render, Railway, Fly.io) หรือ VPS เล็ก ๆ — ข้อควรรู้: แพ็กเกจฟรีมัก**หลับเมื่อไม่มีคนใช้** (เปิดครั้งแรกช้า) และ**ดิสก์อาจถูกล้างเมื่อรีสตาร์ท** จึงต้องใช้ฐานข้อมูลที่ข้อมูลไม่หาย (Postgres ของผู้ให้บริการ หรือ SQLite บนดิสก์ถาวร); ราคา/เงื่อนไขเปลี่ยนบ่อย ต้องตรวจตอนเลือก

### สถาปัตยกรรม
- **เกมยังรันในเบราว์เซอร์** เหมือน Demo (P50) — Server บน Cloud ทำแค่ **บัญชี / คะแนน / Log** (API เล็ก เบา รองรับคนเยอะได้ง่าย)
- หน้าเว็บ (Pages) เรียก API ข้ามโดเมน → CORS อนุญาตเฉพาะโดเมน Pages, ส่ง Token ทาง `Authorization` header
- Password Hash ด้วย `scrypt` (ใน Node อยู่แล้ว ไม่ต้องเพิ่มไลบรารี); ไม่เก็บอีเมล/ชื่อจริง (PDPA, ผู้เยาว์); ความลับอยู่ใน Environment ของ Cloud เท่านั้น
- โหมดห้องเรียน (`npm run serve`) และ Dev ทำงานได้เหมือนเดิมโดยไม่ต้อง Login (เปิดระบบบัญชีด้วย Config)

### W1 — ฐานข้อมูล + API บัญชีบน Server เดิม ✅
- [x] ตาราง `invite_codes` (code, max_uses, used_count, active, created_at), `players` (id, username unique, password_hash, invite_code, created_at), `scores`, `run_logs`
- [x] ชั้นเก็บข้อมูลแยก Interface — **เปลี่ยนจาก SQLite เป็น PGlite** (Postgres ใน Node) ในเครื่อง/เทสต์ ↔ Neon Postgres บน Cloud: SQL ชุดเดียวกัน (SPEC § 4.38)
- **เกณฑ์ผ่าน:** เทสต์ CRUD + Migration ผ่านบน PGlite (AC-69)
- **ผลตรวจ:** AC-69 ผ่าน; `apps/server/src/accounts/` (db, migrations, AccountStore) + `test/accounts.test.ts` 10 ข้อ; tests 347/347 (42 files), typecheck, build และ build:demo ผ่าน; ยังไม่ต่อ API (W2) และยังไม่ทดสอบกับ Neon จริง (W7)

### W2 — สมัครด้วยรหัสเชิญ + Login (บังคับก่อนเล่น) ✅
- [x] `POST /api/auth/register` (ID a–z 0–9 _ 4–20 ตัว, Password ≥ 8, รหัสเชิญ) — ตรวจ+เพิ่ม `used_count` **ในธุรกรรมเดียว** กันสมัครพร้อมกันเกิน N; `POST /api/auth/login` → Token (หมดอายุ เช่น 7 วัน)
- [x] จำกัดการลองผิดต่อ IP/ID
- [x] หน้า Home: ปุ่ม **Play ต้อง Login** → Modal "เข้าสู่ระบบ / สมัคร"; แสดง ID มุมจอ + ออกจากระบบ
- **เกณฑ์ผ่าน:** รหัส max 3 สมัครได้ 3 คนที่ 4 ถูกปฏิเสธ; ยิงพร้อมกัน 10 คำขอสำเร็จ 3 พอดี; ID ซ้ำ/รหัสผิด/ปิดแล้วถูกปฏิเสธ; ไม่ Login กด Play ไม่ได้
- **ผลตรวจ:** AC-70 ผ่าน (SPEC § 4.39); `test/auth.test.ts` 11 ข้อ; tests 358/358 (43 files), typecheck, build และ build:demo ผ่าน; Browser (Server ทดสอบ PGlite โฟลเดอร์ + รหัสเชิญทดสอบ): Play ยังไม่ Login → Modal, รหัสผิดขึ้นข้อความไทย, สมัคร (ID/รหัสพิมพ์เล็กถูกแปลง) แล้วเข้าเกม, Reload ยังเข้าสู่ระบบ, ออกจากระบบ → Play เปิด Modal, Password ผิด/ถูก, จอ 375 px ป้าย ID อยู่ล่าง; Dev ปกติ (ไม่มี DATABASE_URL) Play เข้าเกมทันที; Console มีเฉพาะ 401/403 ของคำขอที่ตั้งใจให้ผิด

### W3 — เครื่องมือครู ✅
- [x] CLI บนเครื่องครู (`npm run admin -- invite create --max 100`) ใช้ Admin key: สร้างรหัส (สุ่ม เช่น `GO-7K3P-9QX2`), ดูจำนวนที่ใช้, ปิดรหัส, รีเซ็ต Password, ลบบัญชี, **ลบ Log/คะแนนรายรหัสเชิญ** (เช่น จบเทอม), ดูพื้นที่ฐานข้อมูลที่ใช้ไป
- **เกณฑ์ผ่าน:** ทำครบจาก CLI; ไม่มี Admin key เรียก API ครูไม่ได้
- **ผลตรวจ:** AC-71 ผ่าน (SPEC § 4.40); CLI เรียก Admin API (`/api/admin/*`) จึงใช้กับ Server ในเครื่องหรือบน Cloud ได้เหมือนกัน; `test/admin.test.ts` 8 ข้อ; tests 366/366 (44 files), typecheck, build และ build:demo ผ่าน; ลอง `npm run admin` จริงกับ Server ทดสอบ (พอร์ต 3003, PGlite โฟลเดอร์): สร้างรหัสสุ่ม/กำหนดเอง, list, player list, reset-password, data delete (ไม่มี --yes ไม่ลบ), stats 7.5 MB (ฐานเปล่า), ไม่มี ADMIN_KEY ขึ้นข้อความไทย, ค่าใน Environment ชนะ .env

### W4 — Log การเล่น (CSV) ✅
- [x] ระหว่างรอบ เก็บเหตุการณ์ (ไม่ละเอียดทุกวินาที): เริ่มรอบ, **ปรับอุปกรณ์** (LED %, พัดลม %, สวิตช์เปิด/ปิด, โดส), เปลี่ยน Speed/Pause, เหตุการณ์ (รั่ว/ไฟดับ/ร้อน/แห้ง), แถบเตือน, จบรอบ (ชนะ/แพ้ + คะแนน) — ใช้ Event log ที่มีอยู่แล้วของ LabSession
- [x] ส่ง Log ขึ้น Server ตอนจบรอบ (และเมื่อออกกลางคัน ถ้าทำได้)
- [x] ครูดาวน์โหลด **CSV** รายรหัสเชิญ/รายผู้เล่น/รายด่าน — คอลัมน์: `เวลาจริง, ผู้เล่น, รหัสเชิญ, ด่าน, รอบ, วันจำลอง, เวลาจำลอง, ชนิด, รายละเอียด, ค่า` (UTF-8 BOM ให้ Excel อ่านภาษาไทยได้)
- **เกณฑ์ผ่าน:** เล่น 1 รอบแล้ว CSV มีทุกการปรับตามลำดับเวลา เปิดใน Excel ภาษาไทยไม่เพี้ยน
- **ผลตรวจ:** AC-72 ผ่าน (SPEC § 4.41); `npm run admin -- log export`; `test/runLog.test.ts` 6 ข้อ; tests 372/372 (45 files), typecheck, build และ build:demo ผ่าน; Browser (Server ทดสอบพอร์ต 3002): Login แล้วเล่น L1 (เปิดปั๊มเติมน้ำ, LED 60 %, Speed 3600x, ปิดปั๊ม) จนจบ → CSV 90 แถวมี BOM, ทุกการปรับเรียงตามเวลาพร้อมค่า (ON/60/3600/OFF), แถวจบรอบมีคะแนน; รอบที่ 2 เริ่มแล้ว Reset → แถวท้าย "ออกกลางคัน"; ยังไม่ได้เปิดไฟล์ใน Excel จริง (ตรวจ BOM + อ่านด้วย Python utf-8-sig)

### W5 — ส่งคะแนน + ตรวจความสมเหตุสมผล ✅
- [x] จบรอบ → ส่ง ด่าน, คะแนน, ดาว, น้ำหนัก, เวลาจำลองที่ใช้, เวลาจริงที่ใช้, เวอร์ชันเกม พร้อม Log (W4)
- [x] ตรวจ: คะแนน 0–1,500, ดาวสอดคล้องสถานะ/คะแนน, เวลาจำลองไม่เกินเวลาด่าน, **เวลาจริงไม่น้อยกว่าที่ความเร็วสูงสุด (1440x) ทำได้**, Log ต้องมีเริ่ม–จบรอบ, ส่งซ้ำไม่ได้ → ไม่ผ่านเก็บเป็น "ไม่นับอันดับ" ให้ครูเห็น
- **เกณฑ์ผ่าน:** คะแนนปลอมเกินเพดาน/เร็วเกินจริงถูกตีตก; คะแนนปกติบันทึกได้
- **ผลตรวจ:** AC-73 ผ่าน (SPEC § 4.42); ผลรอบส่งในคำขอเดียวกับ Log (`POST /api/runs/log` + `result`), เวลาจริงคิดจาก Log, ครูดู `npm run admin -- score list [--unranked]`; `test/scores.test.ts` 16 ข้อ; tests 388/388 (46 files), typecheck, build และ build:demo ผ่าน; Browser (Server ทดสอบพอร์ต 3002): L1 ที่ 1440x ไม่เติมน้ำจนแพ้ (1.15 วันจำลอง, เวลาจริง 1:12) → "นับ"; L1 ที่ 3600x → "ไม่นับ: เร็วกว่าความเร็วสูงสุด 1440x"; ยังไม่ได้ลองรอบชนะจริงใน Browser (ทดสอบรอบชนะด้วยเทสต์)

### W6 — ตารางอันดับ + คะแนนของฉัน ✅
- [x] ตารางอันดับรายด่าน **ทุกคนเห็น** (ID + คะแนน + ดาว) กรอง "กลุ่มของฉัน" ได้ (ไม่แสดงรหัสเชิญ — เป็นความลับใช้สมัคร; ครูกรองรหัสใดก็ได้ด้วย CLI); หน้าเลือกด่านแสดง Best/ดาวจาก Server
- **เกณฑ์ผ่าน:** Login เครื่องอื่นเห็นคะแนนเดิม; กรองรหัสเชิญแล้วเห็นเฉพาะกลุ่มนั้น
- **ผลตรวจ:** AC-74 ผ่าน (SPEC § 4.43); `test/leaderboard.test.ts` 4 ข้อ; tests 392/392 (47 files), typecheck, build และ build:demo ผ่าน; Browser (Server ทดสอบพอร์ต 3002, seed 4 คน 2 รหัส): Home มีปุ่ม 🏆 ตารางอันดับ → ด่าน 1 เรียง 1310/1240/1180/990 ไฮไลต์แถวฉัน, "กลุ่มของฉัน" เหลือ 2 คน, การ์ดเลือกด่านแสดง "☁️ ดีที่สุดของฉัน 1240 ⭐⭐⭐ · ชนะ 1/1 รอบ"; ข้อความผลการบันทึกบนหน้าผ่านด่านตรวจด้วยเทสต์ (ยังไม่ได้ชนะจริงใน Browser)

### W7 — Deploy + เอกสาร ✅
แบ่งเป็น **W7a** เตรียมทุกอย่างที่ไม่ต้องใช้บัญชี (Claude ทำ) และ **W7b** Deploy จริง (ผู้ใช้สมัคร Neon/Render, ใส่ความลับ, อนุญาต push) — SPEC § 4.44
- [x] W7a: CORS_ORIGINS, PORT, LAB_COUNT=0, `render.yaml`, Pages workflow ส่ง `ACCOUNTS_API_URL`, ข้อความ Server กำลังตื่น/นโยบายข้อมูล, `docs/DEPLOY.md`, สแกนความลับ
- **ผลตรวจ W7a:** AC-75a ผ่าน; `test/cloud.test.ts` 3 ข้อ; tests 395/395 (48 files), typecheck, build และ build:demo ผ่าน; จำลองแบบ Pages ↔ Render ในเครื่อง: Demo build (`VITE_ACCOUNTS_API=http://127.0.0.1:3002`) ที่พอร์ต 4174 ↔ Server บัญชี (LAB_COUNT=0, CORS_ORIGINS=http://localhost:4174) พอร์ต 3002 → สมัครผ่านหน้าต่างจริง (เห็นนโยบายข้อมูล), เล่น L1 ที่ 1440x จนแพ้ → `score list` เห็นรอบ "นับ" เวลาจริง 1:19, Console ไม่มี Error; สแกนความลับใน repo ไม่พบ (มีแค่ URL ปลอมในเทสต์); เพิ่ม timeout 30 s ให้เทสต์ sim-core ยาว 2 ข้อที่หมดเวลาตอนเครื่องทำงานหนัก
- [x] W7b: ขึ้น Cloud ตาม D8 — **ผลตรวจ (2026-11-24):** AC-75b ผ่าน; Render `https://green-oak-accounts.onrender.com` + Neon (Singapore); Pages ขึ้นหน้า Login; ครูสร้างรหัส `GO-EQ5X-2CVJ` ด้วย CLI → ผู้ใช้สมัคร `test` บน Pages → ชนะ L1 1492 ⭐⭐⭐ (62.2 g, เวลาจริง 4:33) "นับ" → `log export` 148 แถว ครบการปรับเติมน้ำ/LED; ฐานข้อมูล 7.8 MB, ตั้ง CORS/Env, Pages ชี้ API URL ผ่าน GitHub Actions Variables; README วิธีตั้งค่า + สำรองข้อมูล; นโยบายข้อมูล (เก็บอะไร, Log ไม่หมดอายุจนครูลบ, ลบบัญชีได้)
- **เกณฑ์ผ่าน:** ครบวงจรบนเน็ตจริง: สร้างรหัส → สมัคร → เล่น → คะแนนขึ้นอันดับ → ครูโหลด CSV; สแกนไม่มีความลับใน repo ก่อน push

### W8 — หน้าครู (Admin page) บนเว็บ ✅ (ผู้ใช้สั่งเพิ่ม 2026-11-24)
ทำแทนการพิมพ์ `npm run admin` (CLI ยังใช้คู่กันได้) — ใช้ Admin API เดิมของ W3–W6 ทั้งหมด ไม่ต้องแก้ Server มาก
- [x] เปิดที่ `…/green-oak-plant-lab/?admin` (Pages เดิม แยกจากหน้าเกม) — ใส่ `ADMIN_KEY` ครั้งละรอบ เก็บใน `sessionStorage` (ปิดแท็บหาย) + ปุ่มออกจากระบบ; ผิด 10 ครั้งพักตามเดิม
- [x] แท็บ **รหัสเชิญ**: สร้าง (สุ่ม/กำหนดเอง + จำนวน + หมายเหตุ), ใช้ไป/สูงสุด, ปิด-เปิด, คัดลอกรหัส
- [x] แท็บ **ผู้เล่น**: รายชื่อ (กรองรหัส), รีเซ็ต Password (แสดงรหัสชั่วคราว), ลบบัญชี (กดยืนยัน)
- [x] แท็บ **คะแนน**: ทุกรอบ รวมไม่นับอันดับ + เหตุผลคำไทย, กรองรหัส/ด่าน/ผู้เล่น
- [x] แท็บ **Log**: ปุ่มดาวน์โหลด CSV ตามตัวกรอง
- [x] แท็บ **ระบบ**: สถานะ Server, จำนวนข้อมูล/ขนาดฐานข้อมูล (เทียบ 1 GB), ลบข้อมูลรายรหัสตอนจบเทอม (แสดงจำนวนก่อน + ยืนยัน)
- ไม่ใส่ Key ใน URL/localStorage; ไม่แสดง Key บนจอ; หน้าไม่ลิงก์จากหน้าเกม (ครูเปิดเอง)
- **เกณฑ์ผ่าน:** ทำทุกอย่างของ CLI ได้จากหน้าเว็บ; Key ผิด/ไม่ใส่ใช้ไม่ได้; ปิดแท็บแล้วต้องใส่ Key ใหม่; ไม่มี Console error
- **ผลตรวจ:** AC-76 ผ่าน (SPEC § 4.45); `apps/web/src/admin/` (โหลดแยกแบบ lazy ไม่ต่อ Lab); Server CORS เพิ่ม PATCH/DELETE + expose `x-run-count`; `test/cloud.test.ts` +1 ข้อ; tests 396/396, typecheck, build และ build:demo ผ่าน; Browser จำลอง Pages ↔ Server ข้ามโดเมน (4174 ↔ 3002): Key ผิดขึ้น "Admin key ไม่ถูกต้อง", Key ถูกเข้าได้, สร้างรหัส (หมายเหตุ ม.5/1), ปิดการสมัคร (PATCH), คะแนน, ดาวน์โหลด CSV (BOM + x-run-count, ทดสอบโดยดักลิงก์ไม่บันทึกไฟล์), ตรวจจำนวนก่อนลบ (DELETE dryRun), รีเซ็ต Password, ออกจากระบบแล้ว Key หายจาก sessionStorage และไม่อยู่ใน localStorage; หน้าเกมปกติยังเปิดได้

### W8b — ทางเข้าหน้าครูจากหน้าเกม ✅ (ผู้ใช้สั่ง 2026-11-24)
- [x] หน้า Home ลิงก์ "🧑‍🏫 สำหรับครู" มุมซ้ายล่าง → `?admin` แท็บใหม่ แสดงเมื่อระบบบัญชีเปิด (SPEC § 4.45)
- [x] **แก้ Bug จาก W7a:** Server อ่าน `PORT` → เครื่องมือ Dev ตั้ง `PORT=5173` ให้ทั้ง `npm run dev` → Server ไปฟัง 5173 แทน 3001 (หน้า Dev เรียก API ได้ 502) — เลิกอ่าน `PORT`, `render.yaml` ตั้ง `SERVER_PORT=10000` แทน
- **ผลตรวจ:** AC-77 ผ่าน; tests 396/396, typecheck, build และ build:demo ผ่าน; Browser: Server บัญชีเปิด (3002) เห็นลิงก์ `href=/?admin target=_blank`; Dev (บัญชีปิด) ไม่เห็นลิงก์ และ Dev Server กลับมาฟัง 3001 เรียก API ได้

### P55 — กลับหน้า Home จากหน้าเกม + แสดงผู้ใช้ ✅ (ผู้ใช้สั่ง 2026-11-24)
- [x] ปุ่ม 🏠 หน้าแรก ซ้ายของ "GREEN OAK GARDEN" — กำลังเล่นอยู่หยุดเวลาให้ก่อน, รอบ/ด่านไม่หาย (SPEC § 4.46)
- [x] ป้าย 👤 ID ของผู้ใช้ที่ Login อยู่ ข้างปุ่มหน้าแรก (ระบบบัญชีปิด = ไม่แสดง)
- **ผลตรวจ:** AC-78 ผ่าน; tests 396/396, typecheck, build และ build:demo ผ่าน; Browser Dev: เริ่มรอบ (playing) → กดหน้าแรก → เห็นหน้า Home, Server `paused: true`, runId เดิม → Play กลับมารอบเดิม; Server บัญชีเปิด (3002): หน้าเกมแสดง "👤 student_p55"

### P56 — เล่นแบบ Guest (ไม่ Login ไม่บันทึก) ✅ (ผู้ใช้สั่ง 2026-11-24, แก้ D6)
- [x] ปุ่มรอง "เล่นโดยไม่ Login" ในหน้าต่างเข้าสู่ระบบ + คำเตือนไม่บันทึก (SPEC § 4.47)
- [x] สถานะ "👤 ผู้เยี่ยมชม · ไม่บันทึก" บนหน้า Home และหน้าเกม, ปุ่ม "เข้าสู่ระบบ" ให้เปลี่ยนใจ, หน้าผ่านด่านบอกว่าไม่ได้บันทึก
- [x] รอบที่เริ่มตอน Guest ไม่ถูกส่งแม้ Login ระหว่างรอบ (`anonymous` ใน runLogUploader)
- **ผลตรวจ:** AC-79 ผ่าน; tests 396/396, typecheck, build และ build:demo ผ่าน; Browser (Server บัญชีพอร์ต 3002): Guest เล่น L1 ที่ 1440x จนแพ้ → ไม่มีคำขอ `/api/runs`, จำนวนบน Server ไม่เปลี่ยน; เริ่มรอบเป็น Guest → Login กลางรอบ → จบรอบ → ไม่ถูกส่ง; รอบถัดไปหลัง Login ถูกบันทึก (`student_p55` "นับ"); ไม่มี Console error

### P57 — ปิด Free Play ไว้ก่อน ✅ (ผู้ใช้สั่ง 2026-11-24)
- [x] การ์ด Free Play ในหน้าเลือกด่านกดไม่ได้ + ป้าย "🚧 เร็ว ๆ นี้ — ยังไม่เปิดให้เล่น" (SPEC § 4.48); คำสั่ง `selectLevel: 'free'` ฝั่ง Server ยังอยู่
- **ผลตรวจ:** AC-80 ผ่าน; tests 396/396, typecheck, build และ build:demo ผ่าน; Browser Dev: การ์ดด่าน 1–4 กดได้ (disabled=false), Free Play disabled=true จางลงพร้อมป้ายเร็ว ๆ นี้, ไม่มี Console error
- เปิดใหม่เมื่อเริ่มพัฒนา Free Play จริง (เกี่ยวกับ M3 PLC จริง)

## Milestone G — Game Feel (ผู้ใช้อนุมัติ 2026-12-25, Branch `worktree-game-feel`)

เป้าหมาย: เปิดเว็บแล้วรู้สึกว่าเป็นเกม อ่านน้อยลง และเข้าใจบทบาทก่อนเล่น · ไม่แก้ Simulation, คะแนน, Protocol, PLC และตำแหน่งแผงในเกม (P24b)

### P58 — ชุดสไตล์เกม + หน้า Home ใหม่ ✅
- ฟอนต์ Mitr เก็บในโปรเจกต์ (ใช้ได้แบบไม่มีเน็ต), สี/ปุ่ม/การ์ดชุดเดียว, Home: เริ่มเกม/เล่นต่อ · ด่าน · อันดับ (ปุ่มเรื่องราวมาพร้อม P59); เอาปุ่มคู่มือออกจาก Home
- เกณฑ์ผ่าน: Login / Guest / Server หลับ / ลิงก์ครู / Demo ทำงานครบเหมือนเดิม, ใช้ได้บนจอมือถือ
- **ผลตรวจ:** AC-81 ผ่าน (SPEC § 4.49); tests 400/400, typecheck, build และ build:demo ผ่าน; Browser 1440×810, 1024×600 และมือถือ 375×812

### P59 — Prologue ✅
- 4 ประโยคโดย Mascot แตะเพื่อไปต่อ ข้ามได้ ขึ้นเองเฉพาะครั้งแรก ดูซ้ำได้จากปุ่ม "เรื่องราว"
- เกณฑ์ผ่าน: เวลาจำลองไม่เดินระหว่างอ่าน, ใช้คีย์บอร์ดได้, เทสต์เงื่อนไขขึ้นครั้งแรก
- **ผลตรวจ:** AC-82 ผ่าน (SPEC § 4.50); เทสต์ใหม่ 4 ข้อ (`prologue.test.ts`); Browser 1440×810 และมือถือ 375×812; แก้เพิ่ม: ปุ่มหลักหน้า Home ได้ Focus หลังเชื่อมต่อเสร็จ กด Enter เริ่มได้

### P60 — Role Brief แทน Briefing + เอาคู่มือออก ✅
- การ์ดภารกิจต่อด่าน: ตำแหน่ง, 1 ประโยคเรื่องราว, เป้า/เวลา/อุปกรณ์, สิ่งที่ต้องทำไม่เกิน 3 ข้อ (ตัวเลขมาจาก Server)
- ลบคู่มือจาก Home, Dock และ Briefing; คงคำอธิบายเมื่อคลิกอุปกรณ์ในฉาก และ `docs/GAME-GUIDE.md` สำหรับครู
- เกณฑ์ผ่าน: ไม่มีปุ่มค้างที่ชี้ไปคู่มือ, ทุกด่านมี Brief ไม่เกิน 3 ข้อ (เทสต์)
- **ผลตรวจ:** AC-83 ผ่าน (SPEC § 4.51); tests 407/407, typecheck, build และ build:demo ผ่าน; Browser ครบ 4 ด่าน 1440×810 + มือถือ

### P61 — แผนที่ด่าน ✅
- ผู้ใช้ (2026-12-25): ไม่ทำหน้าชนะ/แพ้ ให้แผนที่บอกว่าแต่ละด่านคืออะไร เล่นยังไง และพาเข้าถึงบทบาท
- แผนที่ 4 จุด (ตำแหน่ง/ดาว/ล็อก) + AP พูดตามบทบาท + เล่นยังไง 3 คู่ "เห็น → ทำ"; แตะดูไม่รีเซ็ตรอบ, เวลาหยุดระหว่างอ่าน
- เกณฑ์ผ่าน: AC-84 (SPEC § 4.52)
- **ผลตรวจ:** ผ่าน; tests 409/409, typecheck, build และ build:demo ผ่าน; Browser 1440×810 + มือถือ ทั้งโหมดปลดล็อก (Demo) และโหมดล็อก (ห้องเรียน); คะแนนของฉันบนแผนที่ (ต้อง Login) ใช้โค้ดเดิม ยังไม่ได้ดูใน Browser

### ~~P62 — หน้าตาในเกม~~ ยกเลิก (ผู้ใช้ 2026-12-25)
- ผู้ใช้: หน้าตาในเกมแบบเดิมดีกว่า → HUD, แผง, แถบสถานะ PLC และข้อความผู้ช่วยคงเดิมทั้งหมด

### P63 — Home แบบเดิม + ด่าน + เรื่องราว ✅
- ผู้ใช้ (2026-12-25): หน้า Home แบบเดิมสวยกว่า ให้ใช้แบบเดิมแล้วเพิ่มด่านกับเรื่องราว
- **ผลตรวจ:** AC-85 ผ่าน (SPEC § 4.53); tests 408/408 (ลบเทสต์คำทักที่เลิกใช้ 1 ข้อ), typecheck, build, build:demo; Browser 1600×860 / 1024×600 / มือถือ พร้อม Login ด้วย Server ชั่วคราว

### P64 — EC ตอนถังว่าง ✅
- ผู้ใช้ (2026-12-25): แก้ EC ที่ขึ้นราว 80 mS/cm ตอนถังว่าง — แก้เฉพาะการแสดงผล ไม่แตะ Model/คะแนน/PLC
- **ผลตรวจ:** AC-86 ผ่าน (SPEC § 4.54); tests 413/413, typecheck, build, build:demo; Browser ด่าน 1 เริ่มที่ "—" แล้วขึ้น 4.08 เมื่อน้ำ 27 %, กราฟเว้นช่วง ไม่มี Console error; การ์ดหัววัดในฉาก 3D ใช้โค้ดเดียวกัน ยังไม่ได้คลิกดูใน Browser

### P65 — วิดีโอในเกม (ร่าง — รอผู้ใช้อนุมัติและส่งลิงก์ YouTube)
- ผู้ใช้ (2026-12-25): อยากสอดแทรกวิดีโอในเกม และจะลง YouTube แบบ Unlisted แล้วส่งลิงก์มา
- **การ์ดภารกิจ:** ปุ่ม "ดูวิธีเล่น" เปิดคลิปของด่านนั้น (EP3_Level1–4)
- **หน้าเรื่องราว:** ปุ่มดู EP1
- **หน้า Home:** เพิ่มปุ่มรอง "วิดีโอ" 1 ปุ่ม สไตล์เดียวกับ ด่าน/เรื่องราว → รายการ EP1, EP2, EP4A, EP4B
- เปิดในหน้าต่างซ้อนในเกม ปิด/ข้ามได้ทุกเมื่อ ไม่เล่นเอง และไม่โหลดอะไรจาก YouTube จนกว่าจะกดดู; มีลิงก์ "เปิดใน YouTube" สำรองเมื่อฝังไม่ได้
- วิดีโอที่ยังไม่มีลิงก์จะไม่มีปุ่ม (FR-55); รหัสวิดีโออยู่ไฟล์เดียว
- **เกณฑ์ผ่าน:** ทุกปุ่มเปิดคลิปตรงด่าน, ปิดแล้วเสียงหยุดและกลับที่เดิม, เวลาจำลองไม่เดินระหว่างดู, ใช้ได้ทั้ง Demo (Pages) และโหมดห้องเรียน, เทสต์ + ตรวจ Browser จอคอม/มือถือ

## Milestone 3–5 (แตก Phase ละเอียดเมื่อถึงรอบ)

| Milestone | Phase คร่าว ๆ |
|---|---|
| M3 One Real FX5U | SLMP 3E Binary client · Batch R/W · Reconnect/Timeout/Heartbeat · Communication Monitor UI · ทดสอบกับ FX5U จริง · Ladder examples |
| M4 Multi-Lab Classroom | 10 LabSession + Config IP · Auth/สิทธิ์ · Teacher Dashboard · SQLite · Concurrent connection test |
| M5 Advanced | Scenario library 10 บท + metrics · Experiment logging/export · Performance evaluation · Real sensor provider architecture |

## Real Prototype — Hardware (H1–H7, อนุมัติ 2026-11-04)

รายละเอียด, Fail-safe และ Checklist KiCad/Firmware: [HARDWARE.md](HARDWARE.md) — ESP32-S3 + W5500 เป็น Modbus TCP Master, FX5U เป็น Slave ใช้ Address ตาม DEVICE-MAP; Dashboard ตัดสินใจทีหลังสุด
- ทำทีละ Phase และหยุดให้ผู้ใช้ตรวจเหมือนเดิม; Firmware ต้องมี Unit test (PlatformIO `native`) ส่วน Hardware ใช้ผลวัดเป็นหลักฐาน
- **ก่อนเริ่ม H1 ต้องตอบ:** เก็บ `firmware/` และ `hardware/` ใน repo นี้ (Public) หรือแยก repo, และ M3 เดิม (SLMP Gateway) ยังทำต่อหรือไม่ (HARDWARE § 10)

### H1 — Modbus Link + Fail-safe
- [ ] ESP32-S3-DevKitC-1 + W5500 บน Breadboard ↔ FX5U Modbus/TCP Slave (ตั้ง Device assignment ให้ D/M ตรง Address)
- [ ] เขียน D100–D112, D120–D121 (Allowlist) อ่าน M101–M106, D200–D202 รอบ 200 ms
- [ ] Fail-safe เมื่อสื่อสารขาด > 3 s และเมื่อ D202 ไม่เดิน > 3 s (PLC STOP) แสดงด้วย LED
- [ ] Unit test: Scaling/Clamp, Allowlist, Fail-safe state machine
- **เกณฑ์ผ่าน:** ถอดสาย LAN / สั่ง PLC STOP แล้วเข้า Fail-safe ≤ 3 s, ต่อกลับแล้วใช้คำสั่ง PLC ทันที

### H2 — Sensor อากาศ/แสง/เวลา
- [ ] Temp/RH (SHT40, I²C), PPFD (PAR รุ่น RS-485, บัส A addr 2), RTC → D100–D102, D109 (VPD), D110 (DLI), D111–D112
- **เกณฑ์ผ่าน:** ค่าใน GX Works3 Monitor ตรงเครื่องวัดอ้างอิงในช่วงที่ยอมรับได้; DLI รีเซ็ตเที่ยงคืน

### H3 — Sensor น้ำ
- [ ] 5-in-1 RS485 (K=1.0, OLED) บนบัส A addr 1 → pH D104, EC D105, Water Temp D103; EC ≥ 1990 µS/cm → D121 bit 13 (ต้องได้ Register map จากผู้ขายก่อน)
- [ ] Water Level (QDY30A Hydrostatic RS485, บัส A addr 3, Calibrate ถังว่าง/เต็ม) → D106 (อ่านไม่ได้ → D121 bit 5), YF-S401 → D107
- **เกณฑ์ผ่าน:** pH/EC ตรงน้ำยามาตรฐานและตรงจอ OLED; Level ตรงไม้บรรทัด ±1 cm; บัส A อ่านได้ครบทั้ง 3 Slave

### H4 — Power Meter
- [ ] PZEM-004T-100A (TTL UART, Modbus RTU) → D108
- **เกณฑ์ผ่าน:** ค่าตรงมิเตอร์อ้างอิง

### H5 — Output + Safety
- [ ] Driver ทุกช่อง (Relay/MOSFET/PWM), Air Pump ขา NC, ตัดปั๊มเติมเมื่อน้ำเกิน 90 % นาน (D121 bit 10), E-Stop, Safety limit, D121
- **เกณฑ์ผ่าน:** ทดสอบตาราง Fail-safe (HARDWARE § 5) ทุกแถวผ่าน

### H6 — PCB (KiCad)
- [ ] Schematic → Layout → สั่งผลิต จากวงจรที่ผ่าน H1–H5 ตาม Checklist HARDWARE § 6
- **เกณฑ์ผ่าน:** ERC/DRC ผ่าน; ประกอบแล้วผ่านเทสต์ H1–H5 ซ้ำ

### H7 — Integration
- [ ] ตู้ปลูกจริง + Ladder แบบเดียวกับที่นักเรียนเขียนกับ Sim (มี Rung D202)
- **เกณฑ์ผ่าน:** รัน 24 ชม. ไม่มี Fail-safe ที่ไม่คาดคิด

## P26 — Green Oak Visual Refinement (ตามภาพผู้ใช้ 2026-10-18)
- ปรับภาพก่อน P22–P25 ตามคำขอล่าสุด; ไม่เปลี่ยนสมการหรือ PLC mapping
- [x] ใบ Rosette กว้างเตี้ย หยักมน และปรับวัสดุปลูก/แสง
- [x] เริ่มด้วย HUD ย่อและแผงควบคุม รายละเอียดเปิดจาก Dock
- [x] ตรวจ Browser High/Low + tests/typecheck/build และ commit

- ผลตรวจ: tests 186/186, typecheck/build ผ่าน; Browser 1280×720 ตรวจมุมรวม/ซูมต้น 5, Low, Dock Sensors, ไม่มี Console error; ไม่ Reset/เริ่มเกมใน Lab ผู้ใช้; เปิด preview 3307 ให้ตรวจรับ ภาพยังเป็น Procedural stylized และยังไม่ได้ตรวจภาพต้นโตเต็มวัย/ตายรอบนี้

## P27 — Flow Sensor ตามภาพตัวอย่าง
- [x] ตัวเรือนดำ ฝาแปดเหลี่ยม ข้อต่อ Union ซ้าย/ขวา คอบน/ล่าง สกรูและสายสัญญาณสั้น
- [x] ต่อท่อเข้าด้านซ้ายให้ตรงแกนทางออกขวา; คง D107/flowLpm และ Clickable เดิม
- [x] tests 186/186, typecheck/build ผ่าน; Browser คลิก Flow Sensor แสดง D107 0.00 L/min และไม่มี Console error; รอผู้ใช้ตรวจรับรูปทรง


## งานปรับท่อและน้ำล้น — 2026-10-18
- จัดท่อน้ำเป็นแนวตรง/ข้อศอกสั้นด้วย RoutedPipe, ลดการพาดเหนือผัก และวางสายปุ๋ยขนานด้านหลัง
- เพิ่ม overflowFlowLpm จากปริมาณน้ำล้นจริงใน Simulation, หยดน้ำ 3D ตาม simTimeS และข้อความเตือนทั้ง 3D/2D; ปิดปั๊มแล้วหยุด ไม่มีการหักคะแนนเพิ่ม
- ตรวจ tests 187/187, typecheck/build ผ่าน; Browser ตรวจคำเตือนและปิดปั๊มขณะ Pause แล้วคำเตือนหาย ไม่มี Console error
- ผู้ใช้ให้หยุดและ commit แล้ว; Preview รุ่นล่าสุด http://127.0.0.1:3308/?lab=lab02 (ตัวอย่างน้ำล้น) ส่วน 3307 เป็น Server รุ่นก่อน ไม่ได้ปิดหรือ Reset
