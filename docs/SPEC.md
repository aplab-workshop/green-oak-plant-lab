---
title: Green Oak Virtual Plant Lab — Specification
version: 2.0
status: M2 implemented — pending user acceptance
updated: 2026-10-17
tags: [green-oak, spec]
---

# Green Oak Virtual Plant Lab — Specification

> [!info] เอกสารชุดนี้
> - **SPEC.md** (ไฟล์นี้) — ปัญหา ขอบเขต ข้อกำหนด และเกณฑ์ตรวจรับ
> - [ARCHITECTURE.md](ARCHITECTURE.md) — โครงสร้าง Software, Data Flow, Simulation Model
> - [DEVICE-MAP.md](DEVICE-MAP.md) — PLC Memory Mapping และ Scaling
> - [PHASES.md](PHASES.md) — Roadmap แบ่ง Phase พร้อม Checklist

---

## 1. Problem Statement

ห้องเรียนมี **Mitsubishi FX5U 10 เครื่อง** และนักเรียน 10 คน แต่ยัง**ไม่มีชุดปลูก Hydroponics จริง** นักเรียนจึงเขียน Ladder Diagram ได้ แต่ไม่มีระบบจริงให้ควบคุมและเห็นผลลัพธ์

**แนวทางแก้:** สร้าง Web Application ที่จำลองระบบปลูกผักสลัด Green Oak แบบ Deep Water Culture (DWC) บน Server โดย
1. Simulation คำนวณค่า Sensor แล้วส่งไปที่ PLC
2. Ladder ของนักเรียนตัดสินใจ แล้วส่งคำสั่ง Actuator กลับมา
3. Simulation คำนวณสภาพแวดล้อมและพฤติกรรมพืชจากคำสั่งนั้น
4. นักเรียนเห็นผลในโมเดล 3D แบบ Interactive ส่วนครูดูทุก Lab ได้จาก Dashboard กลาง

> [!warning] ขอบเขตทางวิชาการ
> แบบจำลองพืชเป็น **Educational Simulation** ใช้สมการที่อธิบายได้และพารามิเตอร์ที่ปรับเทียบได้ **ไม่ใช่**โมเดลทำนายชีววิทยาที่ผ่านการตรวจสอบความแม่นยำ ข้อความนี้ต้องแสดงใน UI ด้วย

## 2. Users

| User | ความต้องการหลัก |
|---|---|
| **Student** (10 คน) | ดู Sensor, ดูสถานะ Actuator ที่ PLC สั่ง, ดูผัก 3D ตอบสนองต่อ Ladder ของตน, ดูกราฟและ Event Log |
| **Teacher** | ดูภาพรวมทั้ง 10 Lab, ส่ง Scenario/Disturbance, Reset Lab, ดูประวัติการทดลอง |
| **Developer/Maintainer** | ปรับพารามิเตอร์ Model, เพิ่ม Adapter (SLMP, Real Sensor, MQTT) โดยไม่กระทบส่วนอื่น |

## 3. Priority

**Functional Simulation > Correct Data Flow > Educational Value > 3D Visual Quality**

เมื่อสองข้อขัดกัน ให้เลือกข้อที่อยู่ทางซ้าย

## 4. Scope by Milestone

| Milestone | เนื้อหา | สถานะ |
|---|---|---|
| **M1** Functional 3D Virtual Plant | Web App, 3D DWC 6 ต้น, Sensor Dashboard, Mock Actuator, Water Balance, Water Shortage Behavior, ทำงานโดยไม่มี PLC | ✅ เสร็จ 2026-10-16 |
| M2 Plant Behavior Engine | Growth Model เต็ม, Light/Nutrient/Root Stress, Recovery, Timeline, Unit Tests | **P8–P15 และส่วนต่อ P16–P19 เสร็จ; รอตรวจรับ** |
| M3 One Real FX5U | SLMP 3E Gateway, Communication Monitor, PLC-in-the-Loop กับเครื่องจริง 1 เครื่อง | |
| M4 Multi-Lab Classroom | 10 PLC, 10 Lab, Student/Teacher Dashboard, Concurrent Test | |
| M5 Advanced | Scenario Management, Data Logging, Performance Evaluation, Real Sensor Architecture | |

### 4.1 M1 — In Scope

- Monorepo โครงสร้างพร้อมต่อยอดถึง M5 (มีแค่ Interface/โฟลเดอร์สำหรับส่วนที่ยังไม่ทำ)
- Simulation Engine บน **Server** แบบ Fixed Time-Step
- Simulation Clock: 1x / 60x / 360x, Pause / Resume, Reset
- Environment Model ขั้นพื้นฐาน: Water Mass Balance, Refill Pump, LED → PPFD/DLI, Air Temp/RH/VPD, Water Temp, EC จาก Salt Mass Balance, Power
- Plant Model ขั้นพื้นฐาน: Hydration, Water Stress, Accumulated Damage, Recovery, Growth อย่างง่าย, Root Length, Health Score
- **Mock PLC Adapter** 2 โหมด
  - `manual` — ผู้ใช้กดสั่ง Actuator จาก UI (แทน Ladder)
  - `auto` — Logic ตัวอย่างในตัว (เช่น Refill แบบ Hysteresis) เพื่อสาธิต Closed-Loop
- WebSocket ส่ง State แบบ Real-time ไปที่ Browser
- Student Dashboard (1 Lab): Header, Sensor Panel, 3D Viewer, Actuator Panel, Plant Detail, กราฟ, Event Log, Speed Control, Reset
- 3D DWC Scene แบบ Procedural: ถัง ฝา Net Pot 6 ใบ, ผัก Green Oak ใบหยัก, ราก, ระดับน้ำ, LED, Fan, Humidifier, Refill/Nutrient A/B/Air Pump, ฟองอากาศ, ท่อ และจุด Sensor
- 3D Interaction: Orbit/Zoom/Pan, คลิกเลือกต้น, คลิก Actuator, Toggle Roots, Cutaway/Transparent Tank, Day/Night, Low Graphics Mode
- Unit Tests (sim-core) และ Integration Test (Sim → Mock PLC → Sim)
- README ภาษาไทย และ `.env.example`

### 4.2 M1 — Out of Scope (ทำใน Milestone ถัดไป)

- การเชื่อมต่อ SLMP กับ FX5U จริง (M3) — M1 มีเฉพาะ `PlcAdapter` interface กับ `MockPlcAdapter`
- Light / Nutrient / Root Stress แบบเต็ม, pH Model แบบละเอียด (M2) — M1 คำนวณค่าเหล่านี้เพื่อแสดงผล แต่ยังไม่ส่งผลต่อพืชครบทุกกลไก
- 10 Lab พร้อมกันบน UI, Teacher Dashboard, Login/สิทธิ์ผู้ใช้ (M4) — Backend ของ M1 รองรับหลาย Lab ในระดับโครงสร้างแล้ว
- SQLite persistence, Scenario Library 10 บท, Performance Metrics (M5) — M1 มีแค่ Event Log ใน Memory และ Scenario `water-shortage` 1 บทสำหรับทดสอบ
- MQTT, InfluxDB, Real Sensor (Phase 2 ของโครงการ)
- Plant 12 ต้น (M1 ใช้ 6 ต้น แต่จำนวนต้นอยู่ใน Config)

### 4.3 M2 — Model Contract (P8, 2026-10-16)

ผู้ใช้อนุมัติให้ดำเนิน P8 → P9 → P10 → P11 ต่อเนื่อง และวันที่ 2026-10-17 สั่งทำ P12 → P13 → P14 → P15 ต่อเนื่อง โดย commit และตรวจ tests/typecheck แยก Phase แล้วหยุดก่อนงานปรับรูปลักษณ์ Model 3D; tag m2 หลังผู้ใช้ตรวจรับ

- P9: Light Stress สะสมจาก PPFD เกินเกณฑ์ โดยความร้อน/ขาดน้ำเพิ่มผล; Low Light ลด Growth ผ่าน Light factor เดิม ไม่สร้าง Stress จากความมืดหรือ DLI ของวันที่ยังไม่ครบ
- P10: EC/pH นอกช่วงทำให้ Nutrient Stress สะสมและลด Growth; pH เป็น Empirical relaxation เข้าสู่ดุลยภาพ 6.2 ด้วย time constant 2 วัน พร้อมผล Refill/Dosing ไม่ใช่เคมีกรด–ด่างหรือระบบปรับ pH อัตโนมัติจริง
- P11: Estimated Oxygen Status เป็นดัชนีไร้หน่วย 0–1 ในถัง ไม่ใช่ DO (mg/L) ขึ้นกับ Air Pump, Water Temperature และปริมาณน้ำ; Root Health สะสมผลจาก Oxygen และ Root access แล้วจำกัด Uptake
- P12: รวม Stress เข้า Damage ถาวรและ Health; ระหว่าง P9–P11 Damage/Health ยังใช้ Water Stress ตาม M1 ส่วน Growth รับ Light/Nutrient และผล Root ผ่านการดูดน้ำแล้ว
  - AC-04 ยังต้องฟื้น Water Stress <0.1 และไม่มี Damage เมื่อเติมทัน แต่ Refill น้ำประปาทำให้ EC เจือจาง จึงไม่รับประกัน Health >95 หากยังมี Nutrient Stress; ตรวจว่า Health ดีขึ้นจากก่อนเติม และตรวจ Stress อื่นแยกตาม M2
- P13: ขยาย Snapshot/History/Events; P14: Diagnostics, Timeline, Growth chart และ Curl; P15: ตรวจรับ M2 ทั้งหมด
  - Snapshot/Event มี `runId` เพิ่มเมื่อ Reset; History/Events REST ยังคงคืน array และส่ง `X-Lab-Run-Id` ใน Header เพื่อทิ้งคำตอบจากรอบเก่าเมื่อ Reset/สลับ Lab; History และ Event ที่คืนเป็นสำเนาไม่แก้ State ย้อนกลับ
  - P14: กราฟและ Timeline ใช้ต้นที่เลือกเดียวกับ Plant panel, ช่วง 6 h/24 h/14 วันสิ้นสุดที่เวลาจำลองปัจจุบัน; Event แสดงของต้นนั้นและ Event ระดับ Lab; ถ้าไม่มีข้อมูลรายต้นให้เว้นว่าง ไม่แทนด้วยค่าเฉลี่ย; Reset จาก Browser อื่นต้องล้างข้อมูลเก่าด้วย runId และไม่รับ REST response ที่ค้างจาก Lab/รอบก่อน
- คง Device map เดิม, ไม่เพิ่มปั๊ม pH, ไม่จำลองธาตุเฉพาะชนิดหรือ A/B imbalance; ค่าเชิงการสอนและสูตรอยู่ใน ARCHITECTURE § 11
- Visual Reference โรงเรือนจากผู้ใช้ใช้ประกอบการออกแบบใน P14; การทำภาพ Final ทั้งฉากเป็นข้อเสนอ P16 แยกต่างหาก ยังไม่ใช่งานใน P8–P11

### 4.4 P17 — Game Dashboard Contract

- ฉาก 3D/2D เป็นพื้นที่หลัก แสดงคะแนน ต้นที่รอด Water Level/EC/pH และต้นที่เลือกแบบย่อ; Sensors/Actuators/Plant/Scenario/Trends/Timeline เปิดรายละเอียดทีละแผง กดปิดหรือ Escape ได้; Controls เดิมยังใช้ได้
- นิยามตาย: Damage สะสมถึง 1 (100%) ตาม Model เดิม ไม่ใช้ Health ต่ำชั่วคราว; ต้นที่ตายคงรูปร่าง ณ ตอนตาย หยุดโต/ดูดน้ำและไม่ฟื้นจน Reset; Web อ่าน deadPlantIds จาก Server
- Care Score 0–1000 คำนวณใน sim-core ทุก Fixed Step: `1000 × aliveFraction × (0.8 × timeAverageHealth/100 + 0.2 × growthProgress)`; growthProgress เป็นค่าเฉลี่ยรายต้นของ Biomass ที่เพิ่มจากต้นรอบเทียบระยะถึง harvestAtG โดย Clamp 0–1; เวลาเริ่มต้น 0 คะแนนและแสดงรอข้อมูล ไม่ให้คะแนนจาก FPS หรือเวลาที่ Pause
- ทุกต้นตาย → Game Over แบบถาวรจน Reset, คะแนนสุดท้าย 0, เก็บเวลาที่แพ้; Simulation/กราฟยังตรวจสอบต่อได้ ไม่มีการปิด PLC commands อัตโนมัติ; UI มีปุ่มดูสาเหตุและเริ่มรอบใหม่
- Best score เก็บเฉพาะรอบที่จบด้วย Reset/เปลี่ยน Scenario/Game Over และมีเวลาจำลองอย่างน้อย 24 h; เก็บคะแนนพร้อมระยะรอบใน Memory ของ Server แยก Lab และ Scenario (ไม่ใช่ Leaderboard ถาวร); รีเฟรช Browser ไม่ล้างคะแนน Reset เริ่มรอบใหม่แต่คง Best; Server restart ล้างทั้งหมด
- ไม่เพิ่ม PLC addresses หรือระบบ Login/แข่งขันข้ามผู้ใช้

### 4.5 P20 — Garden Game Flow Contract (2026-10-18)

- สถานะรอบ (`game.status`): `ready → playing → won | lost`; Lab ใหม่/Reset/เปลี่ยน Scenario เริ่มที่ `ready` โดยเวลาจำลองหยุดไว้ (paused) และคำสั่ง `resume` ถูกปฏิเสธ (409) จนกดคำสั่ง `startGame`
- `startGame` ใช้ได้เฉพาะ `ready` → `playing` และเดินเวลาจำลองต่อ; Speed เปลี่ยนได้ทุกสถานะ
- **เก็บเกี่ยว (Win):** `game.canHarvest = true` เมื่อมีต้นรอดอย่างน้อย 1 ต้นและต้นที่รอดทุกต้นมี Biomass ≥ `harvestAtG` (100 g); คำสั่ง `harvest` ใช้ได้เฉพาะตอน `playing` และ `canHarvest` (มิฉะนั้น 409) → `won`, เวลาจำลองหยุดและ `resume` ถูกปฏิเสธจน Reset
- คะแนนสุดท้ายเมื่อชนะ = Care Score (§ 4.4) + Harvest Bonus; `harvestBonus = round(500 × aliveFraction × timeAverageHealth/100)` (ค่าใน Config `game.harvestBonus`); เก็บ `yieldG` = Biomass รวมของต้นที่รอด ณ ตอนเก็บ; คะแนนสูงสุด 1500
- `lost` คงตาม § 4.4 (ตายครบ, คะแนน 0, Simulation ตรวจต่อได้)
- **Auto = Test เท่านั้น:** ถ้า Mock PLC อยู่โหมด `auto` ขณะ `playing` แม้ครั้งเดียว → `game.testRun = true` จนจบรอบ; รอบ Test ไม่บันทึก Best; ปุ่ม Auto ยังเปิดใช้ใน UI จนกว่าโปรเจกต์เสร็จ; ค่าเริ่มต้น `MOCK_PLC_MODE` ของ Server เปลี่ยนเป็น `manual`
- Best บันทึกเมื่อจบรอบด้วย `won` (คะแนนสุดท้าย; ไม่ต้องถึงเกณฑ์ 24 h เพราะเป็นรอบที่จบสมบูรณ์ — P21) หรือ Reset/Scenario/Game Over ตามเงื่อนไข § 4.4 และไม่ใช่ `testRun`
- Speed ที่รองรับ: 1x / 60x / 360x / 1440x / 3600x (FR-02) — รอบ 25–30 วันจำลองใช้ ~30 / ~12 นาทีจริงที่ 1440x / 3600x; ที่ Speed สูง 1 วินาทีจริง = 24–60 นาทีจำลอง ผู้เล่นควรลด Speed ก่อนสั่ง Refill/Nutrient
- ไม่เพิ่ม PLC addresses และไม่เปลี่ยนสมการพืช

### 4.6 P21 — Levels & Missions Contract (2026-10-18, ผู้ใช้อนุมัติ [[GAME-DESIGN]])

- โหมดรอบ: **Level L1–L4** (เกม) หรือ **Free Play** (`free` — พฤติกรรม P20 เดิม, ใช้ Scenario และฝึก Ladder); Server เริ่ม Lab ที่ L1; คำสั่ง `selectLevel { levelId }` จบรอบเดิม (บันทึก Best ตามกติกา) แล้วเริ่มรอบใหม่ที่ `ready`; เลือกด่านที่ยังล็อก → 409; `applyScenario` เปลี่ยนเป็น Free Play
- แต่ละด่านเริ่มจากต้นผักขนาดต่างกัน (ช่วงหนึ่งของการเติบโต) และใช้ Model พืชเดิมทุกอย่าง:

| Level | ชื่อ | เริ่ม (g/ต้น, ±15%) | เป้าหมาย (g) | เวลาจำกัด (วัน) | งบไฟ (kWh) | ผู้เล่นคุม |
|---|---|---|---|---|---|---|
| L1 | ต้นกล้าแรก | 5 | 10 | 8 | 20 | LED, Refill |
| L2 | อาหารของผัก | 15 | 30 | 8 | 18 | + Nutrient A/B |
| L3 | คลื่นความร้อน | 30 | 60 | 10 (P23: เดิม 9) | 23 | + Fan, Humidifier |
| L4 | ฟาร์มของฉัน | 5 | 100 | 35 | 60 | ทุกอย่าง + Air Pump |

- ค่าเป้าหมายตั้งจาก Simulation ตามสูตรดูแลใน [[GAME-GUIDE]] (LED 80% 06–22 น., Refill <70→90%, Fan >25.5 °C, Humidifier <55%, A+B EC <1.0→1.2): ผล Simulation (seed 1): L1 5.6/8 วัน, L2 6.3/8, L3 7.5/9, L4 28.5/35 (เหลือเวลา 16–30%), พลังงาน 11/14/15/54 kWh ต่ำกว่างบ; LED 100% ใช้ไฟมากและโตช้ากว่า 80% (Light stress)
- **ผู้ช่วยฟาร์ม:** Actuator ที่ด่านนั้นยังไม่ปลดล็อกถูกคุมโดยกฎคงที่ใน Server (เกณฑ์เดียวกับ Ladder ตัวอย่าง: Fan >25.5/<24.5 °C, Humidifier <55/>70 %RH, Air Pump ON; A+B สั่ง**ครั้งละ 1 โดส**เมื่อ EC < 1.0 ตั้งแต่ P22 — ดู § 4.7) แทนค่าจาก PLC เฉพาะ Bit นั้น; ไม่ทำงานระหว่าง Fail-safe; ไม่นับเป็น Auto/Test; `setManualBit` ของอุปกรณ์ที่ล็อก → 409
- **ชนะ:** `canHarvest` เมื่อต้นที่รอดทุกต้น ≥ เป้าหมายของด่าน (Free Play = `harvestAtG`) → `harvest`; ถ้าครบเวลาจำกัดขณะ `canHarvest` → เก็บเกี่ยวอัตโนมัติ; ครบเวลาแต่ยังไม่ถึงเป้า → `lost` ด้วย `lostReason = 'timeout'` (ตายครบ = `'allDead'`)
- **ดาว** เมื่อชนะ: ⭐ ผ่าน + ⭐ ไม่มีต้นตาย + ⭐ สุขภาพเฉลี่ย ≥ 85% และพลังงานสะสม ≤ งบไฟ (`energyKWh` = ∫Power dt ขณะ `playing`; Free Play ไม่มีงบ)
- ผ่านด่าน (ไม่ใช่ `testRun`) → ปลดล็อกด่านถัดไป และเก็บดาวสูงสุดต่อด่าน ใน Memory ของ LabSession (Server restart ล้าง) เหมือน Best; Best แยกตามด่าน/Scenario
- Snapshot เพิ่ม `level` (ด่านปัจจุบันหรือ null) และ `levels` (สถานะปลดล็อก/ดาว); `game` เพิ่ม `targetG`, `timeLimitS`, `energyKWh`, `energyBudgetKWh`, `stars`, `lostReason`
- ไม่เปลี่ยน PLC addresses ใน P21 (pH Down M106 อยู่ใน P22)

### 4.7 P22 — Dose Actuators & pH Down Contract (2026-10-19)

**pH Down Pump (M106)**
- Actuator ใหม่ `phDown` ที่ **M106** (bit) — Gateway อ่าน M100–M106 และยัง**ห้ามเขียน M Device** (FR-31); Fail-safe = OFF; Power 5 W (`power.phDownPumpW`)
- Model (Empirical, เพื่อการสอน): ขณะเปิด pH ลด `nutrient.phDownPerMin` × นาที × (V_ref / V) โดย V_ref = ปริมาตรที่ระดับเริ่มต้น 85% (น้ำน้อย → ลดแรงกว่า), clamp [phMin, phMax]; ไม่คิดปริมาตรกรดที่เติม; ค่าเริ่มต้น 0.1 pH/นาที
- Ladder ตัวอย่าง / Mock Auto: SET M106 เมื่อ D104 > 660, RST เมื่อ D104 ≤ 630
- ผู้เล่นคุมได้ใน **L4** และ Free Play (`PlayerDevice = 'phDown'`); ด่านอื่นผู้ช่วยฟาร์มดูแลโดยสั่ง **1 โดส** เมื่อ pH > 6.6 และไม่มีโดส pH Down ค้างอยู่
- **ผู้ช่วยฟาร์ม Nutrient (แก้ใน P22):** เดิมเปิด A+B แบบ Hysteresis ตามรอบ Poll ซึ่งที่ 3600x ทำให้ปั๊มเปิด 30 นาทีจำลองต่อรอบ และ EC พุ่งเกิน 8 mS/cm หลังเติมน้ำ จึงเปลี่ยนเป็นสั่ง 1 โดส (30 s, EC +≈0.15) เมื่อ EC < 1.0 และไม่มีโดสปุ๋ยค้าง

**คำสั่งโดส** `{ type: 'dose', device: 'refill' | 'nutrient' | 'phDown' }`
| device | Actuator | ระยะเวลา/โดส (เวลาจำลอง) | ผลโดยประมาณที่ระดับน้ำ 85% |
|---|---|---|---|
| `refill` | M102 | 120 s (`dose.refillS`) | +4 L ≈ **+10%** |
| `nutrient` | M103 + M104 | 30 s (`dose.nutrientS`) | EC **+≈0.15** mS/cm |
| `phDown` | M106 | 120 s (`dose.phDownS`) | pH **−≈0.2** |

- **นับเวลาจำลองราย Step** ใน LabSession (Server overlay บนคำสั่งที่ใช้จริง) ผลจึงเท่ากันทุก Speed (1x–3600x) และทุกการแบ่ง Tick; เริ่มที่ Step ถัดไปหลังรับคำสั่ง
- **ไม่เขียน Mock PLC memory** (ต่างจากร่างใน GAME-DESIGN): ถ้าเขียน Bit แล้วรอ Poll (500 ms จริง = 30 นาทีจำลองที่ 3600x) จะคุมระยะเวลาโดสไม่ได้ จึงเป็น "คำสั่งเกม" ของ Server; Snapshot `commands` แสดงค่ารวม overlay แล้ว และ Event log บันทึกการเปิด/ปิดเหมือน Actuator อื่น
- ใช้ได้เฉพาะ Mock PLC **manual** (อื่น ๆ → 409) และไม่อยู่ใน Fail-safe (→ 409); ด่านที่อุปกรณ์ยังล็อก → 409; กดซ้ำ = ต่อคิวเวลาเพิ่ม สูงสุด 5 โดสค้าง (เกิน → 409)
- `setManualBit` ของ Bit ที่กำลังโดสจะ**ยกเลิกโดส**นั้นแล้วใช้ค่าที่สั่ง; เข้า Fail-safe, เปลี่ยนโหมด PLC, Reset/เลือกด่าน → ล้างโดสทั้งหมด
- Snapshot เพิ่ม `doses: { device, remainingS, totalS }[]` (เฉพาะที่ค้าง)
- **LED presets** ใน UI: ปิด / 50% / 80% / 100% (ส่ง `setManualLed` เดิม); Slider ยังอยู่ใน Free Play
- เมื่อต่อ PLC จริง (M3) คำสั่งโดสไม่ใช้ — นักเรียนเขียน Ladder/Timer เอง

### 4.8 P23 — Events & Challenge Contract (2026-10-19)

**เหตุการณ์ (Challenge events)** — ผลเข้า Model โดยตรง ไม่ใช่ Animation; ค่าทั้งหมดอยู่ใน `defaultConfig.ts` ส่วน `challenges`

| Kind | ชื่อ | ผลใน Model | ระยะเวลา (จำลอง) | ผู้เล่นควรทำ |
|---|---|---|---|---|
| `heatWave` | 🔥 คลื่นความร้อน | อุณหภูมิห้อง +5 °C | 6–8 ชม. (เริ่ม 11–13 น.) | เปิดพัดลม ลดไฟ LED |
| `leak` | 💧 ถังรั่ว | รั่ว 1.5 L/h (บวกกับ Disturbance เดิม) | จนกว่าจะกด **ซ่อมถัง** | เติมน้ำ + ซ่อม |
| `powerOutage` | ⚡ ไฟดับ | Actuator ทุกตัว OFF รวม Air Pump และ LED; โดสหยุดนับเวลาระหว่างไฟดับ | 2–3 ชม. | เติมน้ำ/ปุ๋ยให้พอก่อน |
| `dryAir` | 🌵 อากาศแห้ง | RH ห้อง −20 % | 12 ชม. | เปิดเครื่องทำหมอก |
| `alkalineTap` | 🚿 น้ำประปาด่าง | น้ำที่เติมมี pH 8.0 แทน 7.2 | 24 ชม. | เติมทีละน้อย ใช้ pH Down |

- **ตารางเหตุการณ์ Deterministic** ตาม Seed ของ Lab + ด่าน (`Rng` เดิม ไม่ใช้ `Math.random`/`Date.now`) สร้างตอนเริ่มรอบ: เล่นซ้ำ Seed/ด่านเดิมได้ตารางเดิม
  - **L3:** `heatWave` 1–2 ครั้ง ช่วงวันที่ 1–7 ของรอบ (เวลาจำกัดขยายเป็น 10 วัน)
  - **L4:** 3–4 เหตุการณ์ไม่ซ้ำชนิด เลือกจากทั้ง 5 ชนิด ช่วงวันที่ 3–30
  - L1, L2, Free Play และ Scenario ไม่มีเหตุการณ์; เหตุการณ์แต่ละครั้งห่างกันอย่างน้อย 2 วัน
- **เตือนล่วงหน้า 6 ชม. จำลอง** ก่อนเริ่ม → `challenge.warning`; เริ่ม → `challenge.start`; จบ/ซ่อม → `challenge.end` (Event log ภาษาไทย)
- Snapshot เพิ่ม `challenges` เฉพาะที่ถูกเตือนแล้ว (`warned` / `active` / `done`) — เหตุการณ์ที่ยังไม่ถึงเวลาเตือนไม่แสดง
- คำสั่ง `repairLeak` หยุดการรั่วทันทีเมื่อมี `leak` ที่ active (ไม่มี → 409); ไม่หักคะแนน/พลังงาน
- **Auto-pause (ผู้ช่วยหยุดเกม):** เฉพาะโหมดด่าน (L1–L4) ขณะ `playing` และเปิดไว้ (ค่าเริ่มต้น เปิด; คำสั่ง `setAutoPause { enabled }`)
  - หยุดเวลาเมื่อ `challenge.warning` หรือ `challenge.start`
  - หยุดเมื่อค่าใดค่าหนึ่งเป็น**สีแดง (alarm) ครั้งแรกในรอบ** สำหรับ น้ำ, EC, pH, อุณหภูมิอากาศ, RH — ช่วงสีแดงย้ายไป `@gol/shared` (`SENSOR_RANGES`) ใช้ร่วมกับ Dashboard
  - หยุดหลังจบ Tick ที่ตรวจพบ (ช้าได้ไม่เกิน 1 Tick = 6 นาทีจำลองที่ 3600x); Snapshot `autoPause: { enabled, reason }`; กด Resume เพื่อเล่นต่อ (ล้าง reason)
- **สมดุลด่าน:** สูตรดูแลใน GAME-GUIDE + การรับมือ (คลื่นความร้อนลด LED เหลือ 40 %, ซ่อมถังเมื่อรั่ว, pH Down เมื่อ pH > 6.6) ต้องยังผ่าน L3/L4 ได้ ⭐⭐⭐ ภายในเวลา
  - ผลวัด Seed 1–5: L3 (เวลาเดิม 9 วัน) ใช้ 7.45–8.44 วัน เหลือเวลาเพียง 6–17 % จึง**ขยาย L3 เป็น 10 วัน**; L4 ใช้ 29.0–29.4/35 วัน (เหลือ 16–17 %), พลังงาน 54.6–55.9/60 kWh, สุขภาพเฉลี่ย 100 %, ไม่มีต้นตาย

### 4.9 P24 — Game UI Contract (2026-10-19, ปรับ P24b 2026-10-20)

**P24b (ตามผู้ใช้ตรวจ 2026-10-20):** ยกเลิกหน้าจอเกม 5 ส่วน (แถบบน/มาตรวัด/ฉาก/ผู้ช่วย/แถบปุ่ม) และลิ้นชัก 🔬 — **ทุกโหมด (L1–L4 และ Free Play) ใช้ Layout ของ P19**: ฉาก 3D ตรงกลาง, การ์ดคะแนน/เหตุการณ์/สภาพแวดล้อมซ้าย, แผงควบคุมขวา, Dock ล่าง; ไม่เปลี่ยน Model หรือ PLC mapping

เก็บจาก P24 ไว้ 3 ส่วน:
1. **การ์ดเลือกด่าน:** ปุ่ม 🗺️ บนแถบบน (แทน Dropdown) เปิด Dialog การ์ด 4 ด่าน (คำอธิบาย/เป้า g/วัน/งบไฟ/อุปกรณ์ที่คุม/ดาวสูงสุด/🔒) + Free Play; รายละเอียดด่านมาจาก `levels` ใน Snapshot ของ Server (ไม่เก็บค่าซ้ำฝั่ง Web)
2. **ข้อความผู้ช่วย 💬:** เฉพาะโหมดด่าน แถบข้อความเดียวลอยเหนือ Dock ล่าง สีตามความรุนแรง (info/good/warn/danger) ตามลำดับความสำคัญจาก Snapshot (ฟังก์ชัน Pure มีเทสต์): สถานะรอบ → Fail-safe → ไฟดับ → ถังรั่ว → คำเตือนเหตุการณ์ → พร้อมเก็บเกี่ยว → น้ำต่ำ → ต้นขาดน้ำ → EC ต่ำ/สูง → pH สูง → ร้อน/แห้ง → ไฟกลางวัน/กลางคืน → ปั๊มลมปิด → ปกติ; คำแนะนำอ้างปุ่มที่ผู้เล่นคุมได้จริง (อุปกรณ์ที่ล็อกบอกว่าผู้ช่วยฟาร์มดูแล)
3. **หน้าผ่านด่าน:** Dialog ดาว, คะแนน/โบนัส, ผลผลิตรายต้น, โตเฉลี่ย +g จาก History จุดแรก, เวลาที่ใช้, พลังงาน; ปุ่มด่านถัดไป/เล่นซ้ำ/เลือกด่าน; เด้งครั้งเดียวต่อรอบ และเปิดซ้ำได้จากการ์ด "เก็บเกี่ยวสำเร็จ"

Briefing, Loss story และคู่มือ 📖 ใช้ของเดิม

### 4.10 P25 — Plant Feedback Contract (2026-10-20)

ผักแต่ละต้นบอกอาการเองในฉาก (ตาม [[GAME-DESIGN]] § 6) — **ไม่เปลี่ยนสมการพืช, Stress, Damage หรือ PLC mapping**; ทุกอย่างอ่านจาก State ของ Server

**ข้อมูลเพิ่มใน `PlantState` (sim-core, Deterministic):**
- `biomassDayStartG` — Biomass ตอนเที่ยงคืนจำลองล่าสุด (เริ่มรอบ = Biomass เริ่มต้น)
- `gainYesterdayG` — Biomass ที่เพิ่มในวันจำลองที่แล้ว (`null` จนกว่าจะผ่านเที่ยงคืนแรกของรอบ)
- `stageChangedAtS` — เวลาจำลองที่เปลี่ยนระยะล่าสุด (`null` ถ้ายังไม่เคยเปลี่ยน)
- Event `plant.stage` (info): "Plant n: เข้าสู่ระยะ …"

**กฎ (Pure ใน `packages/shared/src/plantFeedback.ts` + Unit test):**
- **Mood:** ตาย (Damage ≥ 1 หรืออยู่ใน `deadPlantIds`) 💀 · Health ≥ 85 😄 · ≥ 65 🙂 · ≥ 40 😟 · < 40 😵
- **สาเหตุ** (ต้นที่ยังไม่ตาย): เลือก Stress สูงสุดที่ ≥ 0.25 — 💧 ขาดน้ำ (`waterStress`) · 🫧 รากหายใจไม่ออก (`1 − rootHealth`) · 🔥 แสงแรง/ร้อน (`lightStress`) · `nutrientStress` แยกเป็น ⚗️ pH ถ้า pH นอกช่วง ok ของ `SENSOR_RANGES` มิฉะนั้น 🧪 ปุ๋ย; ค่าเท่ากันเรียงตามลำดับนี้; ไม่มี Stress เกินเกณฑ์แต่กลางวัน (06:00–22:00) และ PPFD ที่ต้น < 50 → 🌑 มืด; มิฉะนั้นไม่มีไอคอน
- ช่วงกลางวัน 06:00–22:00 ย้ายมาเป็นฟังก์ชันร่วม `isDaytime` ใน shared (ข้อความผู้ช่วยใช้ตัวเดียวกัน)

**ภาพในฉาก 3D:**
- ป้ายเหนือแต่ละต้น: Mood + ไอคอนสาเหตุ, แถบ Damage สีแดงเมื่อ Damage > 0 (ไม่ลดลง)
- ป้าย **"+x.x g"** (โตเมื่อวาน — ข้อความสั้นเพื่อไม่ทับต้นข้าง ๆ) ช่วงเวลาจำลอง 00:00–03:00 ของทุกวัน (เมื่อ `gainYesterdayG` ไม่เป็น null)
- **ฉลองเปลี่ยนระยะ:** ป้าย "🎉 ใบอ่อน!" / "🎉 พร้อมเก็บ!" และวงแหวนสีทองรอบกระถาง ภายใน 3 ชั่วโมงจำลองหลัง `stageChangedAtS`
- ทุกอย่างผูกกับเวลาจำลอง (Pause = ค้าง, Speed สูง = สั้นลง) — ไม่มีตัวจับเวลาฝั่ง Browser
- **ใบชัดขึ้น:** ขาดน้ำ → เหลืองเขียว, ขาดปุ๋ย/pH → เหลืองซีด, แสงแรง → ซีดขาว, Damage → น้ำตาล (ผสมตามค่า Stress); ต้นตาย → น้ำตาลเข้ม ใบตกเต็มที่และเอนล้ม
- แผงต้นผักแสดง Mood, สาเหตุเป็นข้อความ และ "โตเมื่อวาน +x g"

### 4.11 P28 — Plant Panel (2026-10-20, ปรับ P28b)

- **P28b (ผู้ใช้ตรวจ 2026-10-20 "ไม่ชอบ เอาแบบเดิม"):** ยกเลิกแถบ Stamina — แผงต้นผักกลับเป็นแบบ P25 (Meter บาง Hydration/Water stress/Light/Nutrient/Root/Oxygen/Damage/Roots in water + ข้อมูลตัวเลข, Mood/สาเหตุ/โตเมื่อวานตาม § 4.10)
- คงการแก้ Bug: **ต้นตาย** = อยู่ใน `deadPlantIds` **หรือ** Damage ≥ 1 (`isPlantDead` ใน shared) — แสดง 💀 "ตายแล้ว", ไม่แสดงระยะ/สาเหตุ/โตเมื่อวาน ทั้งแผงต้นผักและป้ายในฉาก

### 4.12 P29 — Overflow Penalty Contract (2026-10-20)

เปิดเติมน้ำจนล้นถังทำให้ **เสียคะแนนตามน้ำที่สูญเสีย** แต่ยังเล่นต่อและชนะได้ — ผู้เล่นเลือกได้ว่าจะปลูกให้ผ่าน หรือควบคุมดีเพื่อคะแนนสูง

- นับเฉพาะตอนรอบ `playing` (ด่านและ Free Play): น้ำที่ล้นใน Step นั้น (`totalOverflowL` ที่เพิ่ม) รวมเป็น `game.overflowL` (L)
- พลังงานที่เสียไป `game.overflowKWh` = กำลังไฟ Refill Pump × เวลาที่ปั๊มทำงานขณะน้ำล้น (ยังนับใน `energyKWh` รวมตามเดิม ไม่หักซ้ำ)
- `game.overflowPenalty` = round(`overflowL` × `cfg.game.overflowPenaltyPerL`) ไม่เกิน `cfg.game.overflowPenaltyMax`
  - ค่าเริ่ม 10 คะแนน/L สูงสุด 300 (ปั๊ม 2 L/min → ล้น 1 นาทีจำลอง ≈ −20)
- คะแนน = max(0, คะแนนดูแล − `overflowPenalty`) ระหว่างเล่น; ตอนเก็บเกี่ยวบวก Harvest bonus ตามเดิม; ไม่ทำให้แพ้ ไม่ลดดาว
- UI: การ์ด CARE SCORE แสดง "💧 ล้น x.x L · ⚡ y.yyy kWh · −z" เมื่อ `overflowL` > 0; หน้าคะแนน/หน้าผ่านด่านแสดงรายการหักคะแนน; ข้อความผู้ช่วยขณะน้ำล้น (หลังไฟดับ/ถังรั่ว) "💧 น้ำล้น! ปิดเติมน้ำ — เสียน้ำ x L (−z คะแนน)"; แถบเตือนน้ำล้นในฉากบอกว่าเสียคะแนน

### 4.13 P30 — Photoperiod (LED นานเกิน) Stress Contract (2026-10-20)

ผักต้องการ**ช่วงมืดพัก** — เปิด LED ต่อเนื่องนานเกินทำให้ Light stress สะสม โตช้าลง; ลดไฟหรือปิดไฟช่วยให้ฟื้น (Model เชิงการสอน ยังไม่ปรับเทียบกับข้อมูลจริง)

- `PlantState.lightLoadH` (ชั่วโมงแสงสะสมที่ยังไม่ได้พัก, 0–48) ต่อต้น ตาม PPFD ที่ต้น:
  - PPFD ≥ `restPpfd` (60): เพิ่ม `dtH × min(1, PPFD / loadRefPpfd)` (`loadRefPpfd` 250) — ไฟแรงสะสมเต็มอัตรา, หรี่ไฟสะสมช้าลง
  - PPFD < `restPpfd` (ปิดไฟ/หรี่มาก): ลด `dtH × restRecoveryPerH × (1 − PPFD / restPpfd)` (`restRecoveryPerH` 3 → มืด 8 ชม. ล้างได้ 24 ชม.)
- Photoperiod stress target = min(1, max(0, (`lightLoadH` − `photoperiodMaxH`) / `photoperiodSpanH`)) × `photoperiodMaxStress` (18 ชม., 8 ชม., 0.6)
  - เพดาน 0.6 ต่ำกว่าเกณฑ์ Damage (0.7) → **ทำให้โตช้า ไม่ทำให้ตาย** เมื่อเป็นสาเหตุเดียว
- Light stress target = max(เป้าจากแสงแรงเกิน/ร้อน/ขาดน้ำเดิม, Photoperiod stress target); สะสม/ฟื้นด้วยเวลาเดิม (`stressRiseH` 2, `stressRecoveryH` 4)
- ตารางไฟตามสูตรดูแล 06:00–22:00 (16 ชม.) ที่ LED 80 % **ต้องไม่เกิด Photoperiod stress**; เปิด 24 ชม. เริ่มเครียดหลัง ~18 ชม.
- พารามิเตอร์อยู่ใน `cfg.light` (`restPpfd`, `loadRefPpfd`, `restRecoveryPerH`, `photoperiodMaxH`, `photoperiodSpanH`, `photoperiodMaxStress`)
- UI: แผงต้นผักแสดง "แสงสะสม (ยังไม่พัก)" เป็นชั่วโมง; สาเหตุ 🔥 เปลี่ยนชื่อเป็น "แสงมาก/เปิดไฟนานเกิน"; ข้อความผู้ช่วย (ก่อนเรื่องร้อน/แห้ง) เมื่อมีต้นที่ยังรอด `lightLoadH` ≥ 16 และไฟเปิดอยู่: "เปิดไฟมา x ชม. ผักต้องการช่วงมืด — ปิดหรือลดไฟ"

### 4.14 P31 — Level Watch HUD Contract (2026-10-20)

โหมดด่านแสดง **"สิ่งที่ต้องดูของด่าน"** เป็นแถบลอยด้านบนของฉาก (ตามภาพร่างผู้ใช้) — อ่านค่าจาก Snapshot ของ Server; Free Play ไม่แสดง

**การ์ดเป้าหมาย (ซ้ายสุด):** 🎯 เป้า `targetG` g · ต้นเล็กสุดที่รอด x g (เริ่ม ~`startBiomassG` g) + แถบความคืบหน้า · ⏳ เวลาที่เหลือ "x วัน y ชม. / N วัน" (เวลาจำกัด − `elapsedS`; ก่อนเริ่มรอบ = เต็ม)
- `LevelInfo` เพิ่ม `startBiomassG` (Biomass เริ่มต้นต่อต้นของด่าน)

**มาตรวัดหน้าปัดกลม** (ส่วนโค้ง 240°, แถบเขียว = ช่วงแนะนำ, เหลือง = พอรับได้, เข็มชี้ค่า, ตัวเลขกลาง, ช่วงแนะนำใต้หน้าปัด) ตามอุปกรณ์ที่ด่านให้คุม:

| มาตรวัด | ค่า | ช่วงแนะนำ (เขียว) | พอรับได้ (เหลือง) | สเกล | แสดงเมื่อ |
|---|---|---|---|---|---|
| 💧 ระดับน้ำ | `waterLevelPct` | 65–100 % | 55–100 % | 0–100 | ทุกด่าน |
| ☀️ แสง (PPFD) | `ppfd` | 200–350 | 100–500 | 0–500 | ทุกด่าน; กลางคืนไฟปิด = สีเทา "มืด" |
| 🌙 แสงสะสม | `max lightLoadH` ต้นที่รอด | 0–16 ชม. | 0–18 ชม. | 0–24 | ทุกด่าน (P30) |
| 🧪 EC | `ecMsCm` | 0.8–1.6 | 0.5–2.2 | 0–2.5 | คุมปุ๋ย |
| 🌡️ อุณหภูมิ | `airTempC` | 15–25 °C | 10–29 °C | 10–35 | คุมพัดลม |
| 💨 อากาศ (P33) | VPD → คำ แห้ง/เหมาะสม/ชื้นจัด (ใต้หน้าปัดแสดง RH %) | 0.5–1.7 kPa | 0.3–2.3 kPa | 0–3 | คุมหมอก |
| ⚗️ pH | `ph` | 5.5–6.5 | 5.0–7.0 | 4–8 | คุม pH Down |

- ช่วงของ Sensor ใช้ `SENSOR_RANGES` เดิม; ช่วง PPFD และแสงสะสมเป็นค่าของมาตรวัด (16/18 ชม. ตรงกับ `LIGHT_LOAD_WARN_H` และ `photoperiodMaxH` ค่าเริ่ม)
- จอกว้าง: ถัดจากคอลัมน์การ์ดซ้าย ด้านบนของฉาก; แถบหยุดเกม (P23) เลื่อนลงใต้แถบนี้; จอแคบ: แถวเลื่อนแนวนอนได้ ไม่ทับ Dock/ข้อความผู้ช่วย
- ตรรกะเลือก/แปลงค่าเป็นฟังก์ชัน Pure มี Unit test

### 4.15 P32 — Device Rationale Contract (2026-10-20)

ทุกอุปกรณ์ต้องมีเหตุผลที่ผู้เล่นเห็นได้จาก Model บน Server (ไม่มีผลที่ UI สร้างเอง) — ตารางนี้คือพฤติกรรมที่ต้องเป็นจริงและมี Scenario test

| อุปกรณ์ | ปัญหาที่แก้ | ผลดี (Model) | ผลข้างเคียง / ใช้เกิน |
|---|---|---|---|
| Ventilation Fan (M100) | อากาศร้อน > 25 °C ทำให้โตช้า (`temperatureFactor`) | ลดความร้อนจาก LED ให้อุณหภูมิเข้าหาห้อง **ไม่ต่ำกว่าห้อง** | RH ลด (ไล่ความชื้นในตู้/ลดผลหมอก) |
| Humidifier (M101) | อากาศแห้ง | RH เพิ่ม → VPD ลด → ความต้องการน้ำลด; (P33: Air stress จากแห้งฟื้น) | (P33: ชื้นจัดต่อเนื่อง → Air stress) |
| Water Refill Pump (M102) | น้ำต่ำ รากพ้นน้ำ → Hydration ลด เหี่ยว โตช้า | เติมแล้วรากแช่น้ำ Hydration ฟื้น | ล้น: น้ำ+เกลือออกกับน้ำล้น, น้ำประปาเจือจาง EC และดัน pH เข้าหา pH น้ำประปา, หักคะแนน/แสดง L, kWh (P29) |
| Nutrient Pump A+B (M103/M104) | EC ต่ำ → Nutrient stress โตช้า | โดสพร้อมกันให้ EC กลับช่วง 0.8–1.6 → Stress ฟื้น โตตามปกติ | EC ในช่วงแล้วเติมอีก **ไม่เร่งโต**; EC เกินช่วง → Nutrient stress |
| Air Pump (M105) | Oxygen ในน้ำต่ำ | รักษา Root health และความสามารถดูดน้ำ | ปิดนาน → Oxygen ลด → Root health ลด → ดูดน้ำได้น้อย โตช้า/ขาดน้ำแม้น้ำเต็มถัง |
| pH Down Pump (M106) | pH สูง → ใช้ธาตุอาหารได้น้อย (Nutrient stress แม้ EC พอ) | โดสลด pH เข้าช่วงเหมาะ → Stress ฟื้น | เปิดค้างจน pH ต่ำเกิน → Nutrient stress |
| Grow Light (D200) | แสงน้อย/ไม่มีแสง → ไม่โต/โตช้า (`lightFactor`) | แสงพอดีโตเต็มที่ | แสงแรงเกิน → Light stress (ใบม้วน), เปิดนานเกิน → Photoperiod stress (P30), LED เพิ่มความร้อนและความต้องการน้ำ |

- ผลทั้งหมดสะสม/ฟื้นตามเวลาจำลอง และไม่ขึ้นกับ Speed/การแบ่ง Tick (AC-26 เดิม)
- Scenario tests อยู่ที่ `packages/sim-core/test/deviceRationale.test.ts` — หนึ่ง `describe` ต่ออุปกรณ์ เปรียบเทียบเปิด/ไม่เปิดด้วย Seed เดียวกัน

### 4.16 P33 — Air (VPD) Stress Contract (2026-10-20)

ความเครียดจากสภาพอากาศให้ Humidifier มีเหตุผลทั้ง "เปิดเมื่อแห้ง" และ "ปิดเมื่อชื้นพอ" — Model เชิงการสอน ยังไม่ปรับเทียบกับข้อมูลจริง

- VPD คำนวณภายในจากอุณหภูมิอากาศและ RH (เดิม); หน้าผู้เล่นอธิบายเป็น **แห้ง / เหมาะสม / ชื้นจัด** (`airComfort(vpd)` ใน shared: แห้ง > 1.7 kPa, ชื้นจัด < 0.5 kPa)
- `PlantState` เพิ่ม `dryAirStress` และ `humidAirStress` (0–1) ต่อต้น สะสม/ฟื้นตามเวลาจำลอง (`stepStress`, rise 6 ชม., recovery 6 ชม.) — ไม่กระโดดทันทีเมื่อข้ามเกณฑ์
  - Dry target = clamp((VPD − 1.7)/(2.5 − 1.7)) × 0.5 — VPD สูงต่อเนื่องลด Growth แม้น้ำพอ
  - Humid target = clamp((0.5 − VPD)/(0.5 − 0.2)) × 0.5 — VPD ต่ำต่อเนื่องจำลองข้อจำกัดการลำเลียงธาตุอาหาร (รุ่นแรกลด Growth อย่างเดียว)
  - เพดาน 0.5 < เกณฑ์ Damage 0.7 → **ไม่มี Damage ถาวร โรค หรือเชื้อรา** จากกลไกนี้; รวมใน Health (Stress สูงสุด) เพื่อให้ผู้เล่นเห็น
- รวมแบบไม่หักซ้ำ: `growthFactor = (1 − max(water, 1 − rootHealth, dryAir)) × (1 − light) × (1 − max(nutrient, humidAir))` — แห้งอยู่กลุ่มน้ำ (คายน้ำ/ปิดปากใบ), ชื้นจัดอยู่กลุ่มธาตุอาหาร (ลำเลียงด้วยการคายน้ำ)
- ค่าเกณฑ์ตั้งจากการวัด: สูตรดูแล L1–L4 ได้ VPD 0.93–1.6 kPa (คลื่นความร้อนสูงสุด ~1.96) → สภาพเหมาะสมไม่เกิด Stress; พารามิเตอร์อยู่ใน `cfg.airStress`
- `SENSOR_RANGES.vpdKPa` ปรับเป็น ok 0.5–1.7, warn 0.3–2.3 ให้ตรงกับเกณฑ์ (สีใน Sensor panel)
- Event `plant.dryAir_stress` / `plant.humidAir_stress` (+ `_cleared`) แบบเดียวกับ Stress อื่น
- UI (ไม่เปลี่ยน Layout): แผงต้นผักเพิ่ม Meter "Dry air stress"/"Humid air stress"; สาเหตุบนป้ายผัก 🏜️ อากาศแห้ง / 💦 อากาศชื้นจัด; หน้าปัดด่านที่คุมหมอก (§ 4.14) แสดง "อากาศ" เป็นคำ แห้ง/เหมาะสม/ชื้นจัด (เข็มตาม VPD) พร้อม RH %; ข้อความผู้ช่วยใช้ VPD: แห้ง → เปิดหมอก, ชื้นจัดขณะเปิดหมอก → ปิดหมอก

### 4.17 P34 — Device Rationale in Guide / Helper / Device Info (2026-10-20)

ผู้เล่นเห็น **ปัญหา → อุปกรณ์ → ผลดี → ผลข้างเคียง** ในทุกจุดที่อธิบายเกม ตรงกับ Model (SPEC § 4.15–4.16) — เปลี่ยนเฉพาะข้อความ/เนื้อหา **ไม่เปลี่ยน Layout** ที่ผู้ใช้เลือก

- ข้อความเหตุผลอยู่ที่เดียว `apps/web/src/dashboard/deviceRationale.ts` (`DEVICE_RATIONALE` ต่อ Actuator: ปัญหา / ผลดี / ระวัง) ใช้ร่วมกันโดย:
  - **การ์ดข้อมูลอุปกรณ์** (คลิกอุปกรณ์ในฉาก 3D): เพิ่ม 3 บรรทัด 🩺 ปัญหา · ✅ ผลดี · ⚠️ ระวัง ในการ์ดเดิม
  - **คู่มือในเกม 📖**: แท็บใหม่ "อุปกรณ์ทำอะไร" แสดงทุกอุปกรณ์ (อุปกรณ์ที่ด่านนี้ล็อกระบุ 🔒 ผู้ช่วยฟาร์มดูแล)
- คู่มือ/Briefing/ถ้าเห็น→ทำ/ค่าที่ต้องดู/กฎทอง อัปเดตให้ตรง Model: อากาศ แห้ง/เหมาะสม/ชื้นจัด (P33), พักไฟ ~18 ชม. (P30), น้ำล้นหักคะแนน 10/L (P29), พัดลมเย็นไม่ต่ำกว่าห้องและทำให้อากาศแห้ง, LED 80 % ทำให้ร้อนจนโตช้าถ้าไม่เปิดพัดลม, ปุ๋ยในช่วงแล้วเติมอีกไม่เร่งโต, pH ต่ำเกินจาก pH Down ค้าง
- ข้อความผู้ช่วยเพิ่ม: pH ต่ำกว่า 5.5 (หยุด pH Down / เติมน้ำเล็กน้อย); ข้อความร้อนบอกว่าพัดลมลดได้ถึงอุณหภูมิห้อง
- `docs/GAME-GUIDE.md` อัปเดตให้ตรงกัน (คงการจัดรูปตารางของผู้ใช้)

### 4.18 P35 — Growth Meter Contract (2026-10-20)

แถบ **Growth** แนวตั้งบอกว่าผักไปถึงไหนแล้ว 0 → 100 % (เก็บเกี่ยวได้) และ **กำลังโตเร็วแค่ไหน** (ตามภาพร่างผู้ใช้: ระหว่างฉากกับแผงควบคุม) — ค่าทั้งหมดมาจาก Server

**ข้อมูลจาก Server**
- `CareProgress.harvestProgress` (0–1) = **ต่ำสุด**ของต้นที่รอด `clamp((B − B₀)/(เป้า − B₀))` — 100 % = ทุกต้นถึงเป้า = กดเก็บเกี่ยวได้ (สอดคล้องเงื่อนไข `canHarvest`)
- `PlantState.growthGPerH` = อัตราโตจริงของ Step ล่าสุด (g ต่อชั่วโมงจำลอง)
- `PlantState.growthEfficiency` (0–1.2) = ประสิทธิภาพการโตเทียบศักยภาพของต้นขนาดนั้น = `f_light × f_temp × combinedStress.growthFactor × (1 − Damage)` (ตัวคูณเดียวกับสมการ Growth เดิม ไม่เปลี่ยนผลการโต)

**การแสดงผล** (ต้นที่จำกัดเป้า = ต้นเล็กสุดที่รอด)
- แถบเติมตาม `harvestProgress` พร้อม % และไอคอนต้นกล้า (ล่าง) → ผักโต (บน); 100 % แสดง "เก็บเกี่ยวได้!"
- ป้ายอัตรา "+x.xx g/ชม." + คำ (สีตามระดับ) จาก `growthEfficiency`: ≥ 0.7 **โตตามปกติดี** · ≥ 0.35 **โตช้า** · > 0.02 **ช้ามาก** · ไม่เกินนั้น **ไม่โตเลย**; กลางคืนไฟปิด (นอก 06–22) แสดง **🌙 พักกลางคืน** แทน "ไม่โตเลย"
- Animation: ป้าย "+x.xx" ลอยขึ้นจางหายหนึ่งครั้งต่อชั่วโมงจำลอง (key = ชั่วโมงจำลอง) — Pause แล้วไม่เกิดใหม่, ความเร็วสูงเกิดถี่ขึ้น (ผูกกับเวลาจำลอง ไม่เล่นเอง)
- จอกว้าง: แนวตั้งชิดซ้ายของแผงควบคุม (ถ้าปิดแผง ชิดขอบขวา); จอแคบ: แถบแนวนอนในแถวการ์ด HUD; แสดงทั้งโหมดด่านและ Free Play (ระหว่าง `playing`/`won`; ก่อนเริ่มแสดง 0 %)
- การแปลงค่าเป็นฟังก์ชัน Pure มี Unit test

### 4.19 P36 — Sunlight Contract (2026-10-20)

โรงเรือนได้**แสงแดด**ผ่านหลังคาทุกด่าน (รวม Free Play) — ผู้เล่นต้องคุม LED ตามช่วงเวลา: เช้าแดดอ่อนเติมไฟมาก, ใกล้เที่ยง-บ่ายแดดแรงเติมน้อยหรือปิด, กลางคืนเปิดได้แต่ต้องดูแสงสะสม (P30)

- `sunPpfd(t)` = `peakPpfd × sin(π/2 × phase)` — phase ขึ้นจาก `riseHour` ถึง 1 ที่ `peakHour` แล้วลงถึง 0 ที่ `setHour`; นอกช่วง = 0 (`cfg.sun`: 300 µmol/m²/s, 06:00, 13:00, 19:00)
- PPFD ที่ต้น = แดด (เท่ากันทุกตำแหน่ง) + LED × positionFactor; PAR Sensor (D102) = แดด + LED กลางถัง; DLI, Light stress, แสงสะสม และการโตใช้ค่ารวมนี้
- ความร้อนจากแดด: `T_eq = T_room + (ΔT_LED·LED + heatC·sun/peak)·(1 − η_fan·fan)` (`heatC` 2 °C)
- Snapshot (env) มี `sunPpfd` สำหรับแสดงผล; ไฟดับ (P23) ดับเฉพาะ LED แดดยังมี
- **สูตรดูแล (GAME-GUIDE/ผู้ช่วย/เทสต์สมดุล):** 06:00–22:00 เติม LED = (300 − แดด)/4 % (ปัดทีละ 5 %, 0–100) ให้ PPFD กลางถัง ~300; กลางคืนปิด
- **Ladder ตัวอย่าง (Mock Auto):** 06:00–22:00 ถ้า D102 < 270 → D200 += 5, > 330 → D200 −= 5, อยู่ในช่วงคงไว้; นอกเวลา D200 = 0
- เทสต์ที่ทดสอบกลไก LED/อากาศ/พืชโดยตรงใช้ Config ไม่มีแดด (`sun.peakPpfd = 0`) เพื่อแยกผล

### 4.20 P37 — Level 1 Redesign Contract (2026-10-20)

ด่าน 1 สอนอุปกรณ์ 2 ตัว: **Water Refill Pump** และ **Grow Light Brightness** (ผู้ใช้กำหนด)

**อุปกรณ์**
- ผู้เล่นคุม: Refill Pump (สวิตช์/โดส) และ LED
- Fan, Humidifier, Nutrient A+B, pH Down **ปิดสนิทตลอดด่าน** (ไม่มีผู้ช่วยฟาร์มคุม, ไม่มีโดสอัตโนมัติ); Air Pump เปิดตลอด (ผู้ช่วย)
- `LevelInfo.lockedMode`: `'off'` (ด่าน 1) | `'helper'` (ด่าน 2–4 ตามเดิม); Briefing/คู่มือแสดง "🔒 ปิดไว้ ไม่ใช้ในด่านนี้" แทน "ผู้ช่วยฟาร์มดูแลให้"

**น้ำ**
- เริ่มรอบ **น้ำ 0 %** (`LevelDef.startWaterPct` → `RoundStart.startWaterPct`) — ถังมีปุ๋ยเข้มข้นรองก้นไว้ เท่ากับ EC เริ่มต้นที่ระดับน้ำปกติ (85 %) จึงเติมน้ำถึงช่วงดีแล้ว EC อยู่ในช่วง ไม่ต้องใส่ปุ๋ยในด่านนี้
- ช่วงดี 65–100 %; ล้นหัก 10 คะแนน/L (P29)
- Auto-pause "ค่าแดงครั้งแรก" (P23) **ไม่นับค่าที่แดงอยู่แล้วตอนกดเริ่มปลูก** (ถังว่าง/EC ตอนถังว่าง) จนกว่าค่านั้นจะกลับมาไม่แดงก่อน และ**หยุดเฉพาะค่าที่ผู้เล่นแก้ได้ในด่านนั้น** (น้ำ↔Refill, EC↔ปุ๋ย, pH↔pH Down, อุณหภูมิ↔Fan, RH↔Humidifier) — ใช้กับทุกด่าน; ด่าน 1 เติมน้ำจากถังว่าง pH จะขึ้นหาน้ำประปา (~7.2) แล้วค่อยลดเข้าดุลยภาพ
- **น้ำรั่วเป็นช่วง ๆ** 2–3 ครั้ง ครั้งละ 4–6 ชม. (1.5 L/h) แล้ว**หยุดเอง** — ไม่มีปุ่มซ่อม ผู้เล่นต้องเติมน้ำชดเชย (`ChallengeSpec.leakHours`, `ChallengeView.repairable = false`, `repairLeak` = 409); เตือนก่อน 6 ชม. และ Auto-pause ตามเดิม

**แสง** (แดด P36 + LED): ช่วงดี PPFD 200–350 — เช้าแดดอ่อนเติม LED มาก, ใกล้เที่ยง-บ่ายแดดแรงเติมน้อย/ปิด, กลางคืนเปิดได้แต่ดูแสงสะสม (P30); ไม่มีพัดลม → แดด + LED ทำให้ร้อน ไม่ควรเปิดไฟเกินจำเป็น

**สมดุล:** สูตรดูแล (เติมน้ำ < 70 → 90 %, เติม LED ให้ PPFD ~300 ตอน 06–22) ต้องผ่านด่าน 1 ⭐⭐⭐ และเหลือเวลา ≥ 15 % — ปรับเป้า/เวลา/งบไฟตามผลวัด

### 4.21 P38 — Ignored Plant Factors per Level (2026-10-20)

ผู้ใช้กำหนด: ด่านที่ผู้เล่น**คุมปัจจัยใดไม่ได้ ปัจจัยนั้นต้องไม่มีผลต่อผัก** (ไม่ใช่แค่ซ่อน) — ด่าน 1 คุมได้แค่น้ำกับแสง

- `LevelInfo.ignoredFactors: PlantFactor[]` โดย `PlantFactor = 'temperature' | 'air' | 'nutrient'`; ด่าน 1 = ทั้ง 3, ด่าน 2–4 = `[]` (ผลเดิมครบ)
- `RoundStart.ignoredFactors` → `PlantEnvironment.ignore`; ใน `stepPlant`:
  - `temperature`: ผักใช้อุณหภูมิที่เหมาะ (กลางช่วงที่ดีที่สุดของ `tempCardinalC` = 20 °C) แทนอุณหภูมิอากาศ ทั้งตัวคูณการโต (`f_temp` = 1) และตัวขยาย Light stress จากความร้อน
  - `air`: Dry/Humid air stress = 0 (ไม่สะสม)
  - `nutrient`: Nutrient stress (EC/pH) = 0
  - `temperature`: ออกซิเจนในน้ำที่ลดลงเพราะน้ำอุ่นไม่ทำให้รากเสีย (รากใช้ออกซิเจนอย่างน้อยระดับ `cfg.root.healthyOxygen`)
  - `temperature` หรือ `air`: ความต้องการน้ำของผักใช้ VPD อ้างอิง (`cfg.plant.referenceVpdKPa` = 1.0 kPa) แทน VPD จริง — อากาศร้อน/แห้งที่คุมไม่ได้จึงไม่ทำให้ผักดื่มน้ำมากจนขาดน้ำ (ความต้องการน้ำยังขึ้นกับแสงและขนาดใบ)
- ไม่เปลี่ยนสิ่งแวดล้อมจริง: อากาศยังร้อนจากแดด/LED, EC/pH ยังเปลี่ยนตามการเติมน้ำ/ล้น/รั่ว — แค่ไม่มีผลต่อผักในด่านนั้น
- UI: ข้อความผู้ช่วย, สาเหตุบนผัก และหน้าปัดด่านไม่พูดถึงปัจจัยที่ด่านไม่นับ; หน้าปัด 🌡️ อุณหภูมิแสดงเฉพาะด่านที่คุมพัดลม (เดิม § 4.14)
- สมดุลด่าน 1 วัดใหม่หลังตัดความร้อน — ตั้งเวลาให้สูตรดูแลเหลือเวลา ≥ 15 %

### 4.22 P39 — Short Level 1 & Auto-harvest (2026-10-21)

ผู้ใช้: "เวลาปลูกนานทำให้น่าเบื่อ" → ด่าน 1 สั้นลง และถึงเป้าแล้วจบรอบทันที

- **ด่าน 1 = 3 วัน** โดย**ลดเป้าน้ำหนัก** (ความเร็วการโตเดิม) — ตั้งจากผลวัด: สูตรดูแลถึงเป้าเหลือเวลา ≥ 15 % และแดดอย่างเดียว (ไม่เปิด LED) ไม่ทันใน 3 วัน
- **เก็บเกี่ยวอัตโนมัติทุกด่าน:** Step ที่ผักทุกต้นที่รอดถึงเป้า (`canHarvest`) → `CareGame` เก็บเกี่ยวทันที `playing → won` คิดโบนัส/ดาวตามเดิม แล้วรอบหยุด (หน้าผ่านด่านเด้ง); ไม่ต้องกดปุ่มเก็บเกี่ยว — คำสั่ง `harvest` ยังมี (409 ถ้าจบแล้ว) และการ์ด/ข้อความ "กดเก็บเกี่ยว" จะไม่ปรากฏเพราะจบในทันที
- หมดเวลาก่อนถึงเป้า → แพ้ (timeout) เหมือนเดิม; Free Play เก็บเกี่ยวอัตโนมัติเมื่อถึง `harvestAtG` เช่นกัน

### 4.23 P40 — Simple Speed Choices (2026-10-21)

ผู้ใช้: ปุ่ม Speed 5 ปุ่มทำให้สับสน → แถบ Speed แสดง **3 ปุ่ม**

| ปุ่ม | ใช้ทำ |
|---|---|
| **1x** | เริ่มเกม และหยุดปรับสภาพแวดล้อมระหว่างเกม (เวลาเดินเท่าเวลาจริง) |
| **144x** | เล่นปกติ (1 วินาทีจริง = 2.4 นาทีจำลอง, 1 วันจำลอง = 10 นาทีจริง → ด่าน 1 สามวัน ≈ 30 นาที) |
| **1440x (ทดสอบ)** | ครู/ผู้พัฒนาใช้ทดสอบ (1 วันจำลอง = 1 นาทีจริง) |

- เพิ่ม Speed 144 ใน `SIM_SPEEDS`/`SPEED_VALUES`/zod; Server ยังรับ 60/360/3600 เพื่อ Test และ Tools เดิม แต่ UI ไม่แสดง
- ข้อความเกมที่อ้าง "60x/360x/3600x" (คู่มือ Speed) ปรับเป็น 1x/144x/1440x

### 4.24 P41 — Mascot Leak Prank in Level 1 (2026-10-21)

ผู้ใช้: ให้ Mascot AP LAB วิ่งเข้ามาทำถังรั่วแล้ววิ่งออก แบบน่ารัก **ไม่เตือนล่วงหน้า** ขึ้นแค่เหตุการณ์ที่เกิดขึ้น; รั่วแล้วหยุดเอง (เฉพาะด่าน 1)

- `ChallengeSpec.surprise` (ด่าน 1 = true): ไม่มี Event `challenge.warning` และไม่ส่ง View สถานะ `warned` — เหตุการณ์ข้าม scheduled → active
- **ตารางรั่วด่าน 1** (`ChallengeSpec.leakDays`, ผู้ใช้กำหนดหลังพบว่าด่าน 3 วันเจอรั่วแค่ 0–1 ครั้ง): วันแรกของรอบ **1 ครั้ง 3 ชม.** (เริ่ม 10:00–18:00 ให้มีเวลาเติมน้ำจากถังว่าง), วันที่สอง **3 ครั้ง ครั้งละ 2–3 ชม.** (07:00–22:00 แบ่ง 3 ช่วงเท่ากัน สุ่มเวลาเริ่มรายนาทีในแต่ละช่วง ไม่ทับกัน) — รวม 4 ครั้งก่อนเก็บเกี่ยว; 1.5 L/h, หยุดเอง, ซ่อมไม่ได้ (เดิม P37: 2–3 ครั้ง 4–6 ชม. วัน 1–6)
- **ช่วง Mascot** (เวลาจำลอง, `cfg.challenges.mascotEnterS` = `mascotExitS` = 600 s):
  - `startS − 600` → `startS`: Mascot วิ่งเข้ามาที่ถัง (ยังไม่มี Log/การ์ด/Auto-pause)
  - `startS`: เตะถัง — น้ำเริ่มรั่ว (ผลต่อ Model เริ่มทันที)
  - `startS` → `startS + 600`: วิ่งออก แล้วจึงมี Event `challenge.start` ("💧 ถังรั่ว! … ~N ชม.") + การ์ดเหตุการณ์ + Auto-pause ตามเดิม (Mascot ออกจากฉากก่อนเกมหยุด)
- Snapshot `mascot: { progress } | null` — `progress` 0–1 ตลอดช่วง 1,200 s (0.5 = เตะถัง); Server คำนวณจากเวลาจำลอง ภาพ 3D จึงหยุดตาม Pause และเร็วตาม Speed (144x ≈ 8 วินาทีจริง)
- ภาพ: Sprite จาก `AP_LAB_Mascot` (ตัดพื้นหลังขาว) วิ่งเด้งตามทางเดินหน้าถัง หันตามทิศ, ท่าดีใจตอนเตะ, น้ำหยดจากมุมถังขณะ `tank.leakLph > 0` (อัตรารั่วจริงรวมเหตุการณ์)
- ด่าน 2–4 และ Free Play ไม่เปลี่ยน (ยังเตือน 6 ชม.)

### 4.25 P42 — Level 1 at 720x & Low-water Alert (2026-10-21)

ผู้ใช้: ผู้ช่วยไม่ต้องหยุดเกมตอนถังรั่ว ให้แจ้งเมื่อน้ำต่ำกว่า 65 %; 144x ช้าเกิน → ปรับเกมให้เล่นที่ **720x** (เฉพาะด่าน 1 ก่อน)

**Auto-pause ด่าน 1** (`LevelInfo.waterPausePct` = 65; ด่านอื่น `null` = กติกาเดิม)
- Event `challenge.start`/`challenge.warning` **ไม่หยุดเกม** — ยังขึ้น Event log/การ์ดเหตุการณ์ตามเดิม
- หยุดเกมเมื่อระดับน้ำ **< 65 %** ("น้ำเหลือ N % ต่ำกว่า 65 % — เปิด 🚰 เติมน้ำ") แล้ว**ติดอาวุธใหม่เมื่อน้ำกลับ ≥ 65 %** (หยุดได้ทุกครั้งที่น้ำตกลงมาใหม่); ตอนเริ่มถังว่างยังไม่นับจนกว่าน้ำจะถึง 65 % ครั้งแรก
- ค่าแดงของระดับน้ำ (< 55 %) ไม่หยุดซ้ำในด่านที่มี `waterPausePct`

**ความเร็ว** (`LevelInfo.playSpeed`): ปุ่ม Speed = 1x · `playSpeed` · 1440x (ทดสอบ); ด่าน 1 = **720x** (1 วันจำลอง = 2 นาทีจริง, ด่าน 3 วัน ≈ 6 นาที), ด่าน 2–4/Free Play = 144x ตามเดิม; เพิ่ม 720 ใน `SIM_SPEEDS`/`SPEED_VALUES`/zod

**ปรับด่าน 1 ให้เหมาะกับ 720x** (`LevelDef.cfg` → `RoundStart.cfg` ทับ Config เฉพาะรอบนั้น)
- Refill Pump ด่าน 1 = **0.4 L/min** (เดิม 2.0) — สวิตช์เติมน้ำที่ 720x ได้ ~12 %/วินาทีจริง เท่ากับ 144x เดิม; โดสเติมน้ำ = 600 s จำลอง (ยัง 4 L ≈ 10 % ต่อครั้ง)
- Mascot วิ่งเข้า/ออก = 2,400 s จำลองต่อช่วง (~3.3 วินาทีจริงที่ 720x)
- PLC D107 Flow แสดงค่าจริงของรอบ (0.4 L/min ขณะเติม)

### 4.26 P43 — Level 1 Feedback Round (2026-10-21)

ผู้ใช้ลองด่าน 1 ที่ 720x แล้วสั่ง 5 ข้อ:

1. **การ์ดอุปกรณ์ที่คลิกในฉาก 3D ไม่ทับ HUD** — ย้าย `DeviceInfo` ไปมุมขวาบนของฉาก (ใต้แถบเครื่องมือ)
2. **น้ำ < 65 % แจ้งเตือนอย่างเดียว ไม่หยุดเกม** — แทนที่ § 4.25: `LevelInfo.waterAlertPct` (เดิม `waterPausePct`) → Snapshot `waterAlert: string | null` ("💧 น้ำเหลือ N % ต่ำกว่า 65 % — เปิด 🚰 เติมน้ำ") แสดงเป็นแถบสีเหลืองบนฉาก**ไม่มีปุ่มเล่นต่อ** หายเองเมื่อน้ำกลับ ≥ 65 %; Event log `tank.low_water` ทุกครั้งที่น้ำตกลงต่ำกว่าใหม่; ไม่ขึ้นตอนเริ่มถังว่างจนกว่าน้ำจะถึง 65 % ครั้งแรก; ไม่ขึ้นกับสวิตช์หยุดอัตโนมัติ; ถังรั่วยังไม่หยุดเกม
3. **Grow Light Brightness เป็น Slider 0–100 %** ทุกโหมด (แทนปุ่ม ปิด/50/80/100) — ปล่อยเมาส์/คีย์แล้วจึงส่ง `setManualLed`
4. **ถังรั่วแรงและบ่อยขึ้น** (ด่าน 1): 3 L/h (เดิม 1.5, `LevelDef.cfg.challenges.leakLph`); วันแรก 2 ครั้ง (10:00–20:00), วันที่ 2–5 วันละ 4 ครั้ง (06:00–22:00) ครั้งละ 2–3 ชม. ไม่ทับกัน (แทนตาราง § 4.24)
5. **ด่าน 1 = 5 วัน** — เป้าตั้งจากผลวัด (สูตรดูแลเหลือเวลา ≥ 15 %, แดดอย่างเดียวไม่ทัน): **8.8 g**, งบไฟ 35 kWh

### 4.27 P44 — Level 2 Redesign (2026-10-22)

ผู้ใช้ทดสอบด่าน 1 เสร็จ → นำสิ่งที่พัฒนาในด่าน 1 (P37–P43) มาใช้กับด่าน 2 "อาหารของผัก" (ผู้ใช้เลือก: นับ น้ำ + แสง + EC, Mascot รั่วน้อยลง, 5 วัน)

**อุปกรณ์:** ผู้เล่นคุม Refill + LED + ปุ๋ย A+B; Fan/Humidifier/pH Down ปิดสนิท (`lockedMode: 'off'`), Air Pump เปิดตลอด

**ปัจจัยที่นับ:** น้ำ + แสง + EC — เพิ่ม `PlantFactor 'ph'`: ด่านที่ไม่นับ `ph` ใช้ pH ที่เหมาะ (Nutrient stress คิดจาก EC อย่างเดียว) — ด่าน 2 `ignoredFactors = ['temperature', 'air', 'ph']`; ด่าน 1 คง `'nutrient'` (= EC และ pH ไม่นับทั้งคู่); ผู้ช่วย/สาเหตุบนผักไม่พูดถึง pH ในด่านที่ไม่นับ

**เริ่มรอบ:** น้ำ 85 % แต่ **EC 0.6** (ต่ำกว่าช่วงดี 0.8–1.6, `cfg.nutrient.initialEc`) — ผู้เล่นต้องใส่ปุ๋ยตั้งแต่ต้น; เติมน้ำประปาเจือจาง EC, ผักดื่มน้ำมากกว่าเกลือ (EC ค่อย ๆ ขึ้น)

**ความเร็ว 720x** (เหมือนด่าน 1): Refill 0.4 L/min โดส 600 s; ปุ๋ย A/B **0.01 L/min ต่อตัว โดส 150 s** (ยัง EC +0.15 ต่อโดส; สวิตช์ค้างเปลี่ยนช้าลง 5 เท่า), `phDropPerDoseMin` ÷5 ให้ pH ลดต่อโดสเท่าเดิม

**Mascot ถังรั่ว (surprise, 3 L/h):** วันละ 2 ครั้ง ครั้งละ 2–3 ชม. (วันแรก 10:00–20:00, วันที่ 2–5 06:00–22:00) — รั่วแล้วต้องเติมน้ำ น้ำประปาทำให้ EC เจือจาง → ต้องเติมปุ๋ยตาม

**แจ้งเตือนแทนการหยุดเกม (ขยาย § 4.26):** ด่านที่มี `waterAlertPct` = **ไม่หยุดเกมอัตโนมัติเลย** (เหตุการณ์และค่าแดง); Snapshot `waterAlert` → **`alerts: string[]`** แถบเหลืองไม่หยุดเกม: น้ำ < 65 % (เดิม) และ — ด่านที่ผู้เล่นคุมปุ๋ย — **EC < 0.8** ("🧪 EC 0.62 ต่ำ — กด 🧪 ใส่ปุ๋ย") / **EC > 1.6** ("🧪 EC 1.75 เข้มเกิน — เติมน้ำเจือจาง หยุดใส่ปุ๋ย"); Event log ครั้งละหนึ่งครั้งต่อการออกนอกช่วง

**เวลา/เป้า:** 5 วัน เริ่ม ~15 g (อายุ 23 วัน) — เป้าและงบไฟตั้งจากผลวัด: สูตรดูแล (รวมใส่ปุ๋ย EC < 1.0 → 1.2) เหลือเวลา ≥ 15 % และ **ไม่ใส่ปุ๋ยเลยไม่ทัน**

### 4.28 P45 — Sleeping & Tired Plants at Night (2026-10-22)

ผู้ใช้: ช่วงกลางคืน (22:00–06:00) ให้ผักทำหน้าหลับ 😴 และถ้าให้แสงตอนผักหลับให้ทำหน้าเหนื่อย 🥵 — **ภาพอย่างเดียว ไม่เปลี่ยน Model** (Photoperiod stress P30 คงเดิม)

- `PlantMood` เพิ่ม `'sleeping'` 😴 และ `'tired'` 🥵; `plantMood(p, dead, minuteOfDay?)` — ส่ง `minuteOfDay` แล้วใช้กฎกลางคืน (นอก `isDaytime`):
  - ต้นได้แสง `p.ppfd ≥ NIGHT_LIGHT_PPFD` (10 µmol/m²/s — มี LED เปิด) → **tired** 🥵 (ทุกระดับสุขภาพ ยกเว้นตาย)
  - มืด และสุขภาพดี/พอใช้ (happy/ok) → **sleeping** 😴; ต้นที่ 😟/😵 ยังแสดงหน้าเดิมเพื่อให้เห็นปัญหา
- ใช้ที่ป้ายเหนือผักในฉาก 3D และหัวแผงต้นผัก; Tooltip: "😴 ผักกำลังหลับ (22:00–06:00)" / "🥵 ผักง่วงแต่ยังโดนแสง — ปิดไฟตอนกลางคืน"
- ผู้ช่วย: ข้อความกลางคืนที่ LED เปิดเดิม ("กลางคืนแล้ว ปิดไฟ…") เปลี่ยนเป็น "🥵 กลางคืนแล้ว ผักกำลังจะนอนแต่ไฟยังเปิด — ปิด 💡 LED ให้ผักพัก" ระดับ warn (ลำดับความสำคัญเดิม)

### 4.29 P46 — Level 3 Redesign: Mascot Brings Heat & Dry Air (2026-10-22)

ผู้ใช้เล่นด่าน 2 ผ่าน → พัฒนาด่าน 3 "คลื่นความร้อน" แบบด่าน 1–2 (ผู้ใช้เลือก: นับ น้ำ + แสง + EC + อุณหภูมิ + อากาศ, 5 วัน, ถังรั่วน้อยลง, คลื่นความร้อน + อากาศแห้งที่ **Mascot พามา** เกิดทันที ไม่เตือน มีแถบเตือน ไม่หยุดเกม)

**อุปกรณ์:** ผู้เล่นคุม Refill + LED + ปุ๋ย + Fan + Humidifier; pH Down ปิดสนิท (`lockedMode: 'off'`), Air Pump เปิดตลอด; `ignoredFactors = ['ph']`

**ตารางเหตุการณ์รายวัน (ทุกชนิด surprise):** `ChallengeSpec.leakDays` → **`days: ScheduledDay[]`** แต่ละรายการมี `kind` (ค่าเริ่ม `'leak'`) — วางช่วงเวลาไม่ให้ทับกันในวันเดียว
- วันแรก: ถังรั่ว 1 ครั้ง (10:00–16:00)
- วันที่ 2 และ 4: 🔥 คลื่นความร้อน 1 ครั้ง (เริ่ม ~10:00–12:20 นาน 6 ชม., ห้อง +5 °C) แล้วถังรั่ว 1 ครั้ง (19:00–23:00)
- วันที่ 3 และ 5: 🌵 อากาศแห้ง 1 ครั้ง (เริ่ม ~07:00–08:20 นาน 6–8 ชม., RH −20 %) แล้วถังรั่ว 1 ครั้ง (17:00–22:00)
- ถังรั่ว 2–3 ชม. 3 L/h (วันละ 1 ครั้ง น้อยกว่าด่าน 2)

**Mascot ทุกชนิดเหตุการณ์ surprise:** Snapshot `mascot: { progress, kind }`; ถังรั่ว = วิ่งมาเตะถัง (เดิม), คลื่นความร้อน = **ถือ 🔥** วิ่งมา ชูขึ้นแล้วปล่อยหน้าถัง, อากาศแห้ง = **ถือ 🌵** — ผลเริ่มที่ `startS`, ประกาศ/การ์ดหลัง Mascot ออก (เหมือน § 4.24)

**แถบเตือน (ขยาย § 4.27, ไม่หยุดเกม):** ด่านที่ผู้เล่นคุม Fan: อุณหภูมิอากาศ **> 25 °C** "🌡️ ร้อน N °C — เร่ง 🌀 พัดลม / ลดไฟ LED", **< 15 °C** "🌡️ เย็น N °C — หรี่พัดลม" (P48: พัดลมเป็น Slider); คุม Humidifier: VPD แห้ง (> 1.7 kPa) "💨 อากาศแห้ง (VPD N kPa) — เปิด 🌫️ หมอก", ชื้นจัด (< 0.5 kPa) "💦 อากาศชื้นจัด (VPD N kPa) — ปิดหมอก" (แสดง VPD ไม่ใช่ RH เพราะอากาศร้อนทำให้แห้งได้แม้ RH อยู่ในช่วงดี); Event log ครั้งละหนึ่งครั้งต่อการออกนอกช่วง

**ความเร็ว 720x / Config:** เหมือนด่าน 2 (Refill 0.4 L/min โดส 600 s, ปุ๋ย 0.01 L/min โดส 150 s, `phDropPerDoseMin` ÷5, Mascot 2,400 s, รั่ว 3 L/h); เริ่ม EC/น้ำปกติ (1.2, 85 %)

**เวลา/เป้า:** 5 วัน เริ่ม ~30 g (อายุ 28 วัน) — เป้า/งบไฟจากผลวัด: สูตรดูแล (พัดลม/หมอก/คลื่นความร้อนลดไฟ 40 %) เหลือเวลา ≥ 15 %, **ไม่ใช้พัดลมและหมอกไม่ทัน**

### 4.30 P47 — Developer Unlock-all Levels (2026-10-22)

ผู้ใช้: "ปลดล็อกทุกด่านสำหรับผู้พัฒนา" — ทุกครั้งที่ Dev server รีสตาร์ท ด่านที่ปลดล็อก (เก็บใน Memory) หายจนต้องเล่นด่านก่อนหน้าใหม่

- Config `UNLOCK_ALL_LEVELS` (`true`/`false`) → `LabSessionOptions.unlockAllLevels`; **ไม่ตั้งค่า = เปิดเมื่อรันด้วย `npm run dev`** (ตรวจจาก `npm_lifecycle_event === 'dev'`) และ**ปิดในโหมดห้องเรียน** (`npm run serve`/`npm start`) — ครูบังคับได้ด้วย `.env`
- เปิดอยู่: ทุกด่าน `unlocked: true` ตั้งแต่เริ่ม (รวมหลัง Reset/รีสตาร์ท), `selectLevel` ไม่ปฏิเสธ; ดาว/Best ยังนับตามเดิม
- Snapshot `devUnlockAll: boolean`; หน้าเลือกด่านแสดงป้าย "🔓 โหมดผู้พัฒนา: ปลดล็อกทุกด่าน" เพื่อไม่ให้สับสนกับโหมดนักเรียน

### 4.31 P48 — Fan Speed D201, Air Balance, Nutrient A+B, Mascot Power Outage (2026-10-23)

ผู้ใช้ทดลองด่าน 3 แล้วสั่ง 4 ข้อ:

**1. ปุ่มปุ๋ยรวม "Nutrient Pump A+B"** — แผงควบคุมแสดงสวิตช์เดียว (M103+M104) สั่งทั้งสอง Bit พร้อมกัน; PLC/Device map ยังแยก M103/M104 (Ladder สั่งแยกได้เหมือนเดิม)

**2. พัดลมปรับความเร็ว 0–100 % — D201** (ผู้ใช้เลือก): `ActuatorCommands.fan: boolean` → **`fanPct: number`**; Ladder เขียน **D201 Fan Speed** (INT16 0–100, นอกช่วง Clamp + `command.out_of_range`) และ **เลิกใช้ M100**; Gateway อ่าน M101–M106 + D200–D201 (ยังห้ามเขียน M/D200/D201); แผงควบคุมเป็น Slider เหมือน LED; Mock Auto program สั่ง D201 = 100/0; Fail-safe D201 = 0; พลังงานพัดลม = 15 W × fanPct/100; ใบพัด 3D หมุนตามความเร็ว
   - **Model อากาศใหม่** (พัดลม = ระบายอากาศ + Cooling pad แบบระเหยน้ำ): `T_eq = T_room + H·(1 − η·f) − C_fan·f` โดย `H` = ความร้อน LED + แดด, `f` = fanPct/100, `C_fan` = `cfg.air.fanCoolingC` (ทำให้เย็นกว่าห้องได้) — พัดลมเต็มที่ต้องคุมอุณหภูมิให้ ≤ 25 °C ได้แม้คลื่นความร้อนตอนเที่ยง และเปิดมากเกินตอนกลางคืนจะเย็นเกิน (ต้องหรี่เอง)
   - RH: ผลพัดลมต่อความชื้น (`fanHumidityLoss`, ความชื้นสะสมในกล่อง) แปรตาม `f`; อากาศที่เย็นกว่าห้องทำให้ RH สูงขึ้นตามเดิม (`rhPerDegC`)

**3. Humidifier สมดุล ใช้ได้จริง** (ยังเป็น Bit M101): ปรับ `humidifierGainPct`/`fanHumidityLoss` ให้ทุกสถานการณ์ (ปกติ/ร้อน/แห้ง/กลางคืน) **เปิดหมอกแล้วออกจาก "แห้ง"** และ **ปิดหมอกแล้วออกจาก "ชื้นจัด"** ได้ — ตารางผลวัดใน PHASES P48 และเทสต์ "คุมได้ทุกสถานการณ์": มีค่าพัดลม % + หมอก เปิด/ปิด ที่ให้อุณหภูมิ 18–25 °C และอากาศ "เหมาะสม" (VPD 0.5–1.7)

**4. Mascot ปิด Power Meter → ไฟดับชั่วคราว** (`powerOutage` surprise): Mascot วิ่งไปที่ Power Meter (แทนหน้าถัง) ชูมือกดปิด แล้ววิ่งออก; ไฟดับ **1–2 ชม.** (`cfg.challenges.outageHours` ต่อด่าน); อุปกรณ์ทุกตัวหยุดตามเดิม (SPEC § 4.8)
   - ด่าน 2: **2 ครั้ง** (วันที่ 2 และ 4) · ด่าน 3: **4 ครั้ง** (วันที่ 1, 2, 4, 5) · ด่าน 4: **8 ครั้ง** (ทุก ~4 วัน) — ด่าน 4 เพิ่มผ่าน `ChallengeSpec.extraDays` (surprise ต่อรายการ) รวมกับเหตุการณ์สุ่มแบบเดิม
   - ตารางวันเดียวกันไม่ให้ Mascot ซ้อน; เป้าด่าน 2–3 วัดใหม่หลังเพิ่มไฟดับและเปลี่ยน Model พัดลม (สูตรดูแลเหลือเวลา ≥ 15 %)

### 4.32 P49 — Fan Dries the Air (2026-10-23)

ผู้ใช้: "เปลี่ยนการเปิด Fan Speed ทำให้แห้งลง" — เดิม (P48) พัดลมเย็นแล้ว RH สูงขึ้น (แบบ Cooling pad) ขัดกับความเข้าใจทั่วไปว่าพัดลมระบายอากาศทำให้แห้ง

- RH: `RH_eq = RH_room + ΔRH + G_hum·hum·(1 − L_fan·f) + M_enc·(1 − f) − D_fan·f − k·max(0, T − T_room)`
  - **`D_fan` = `cfg.air.fanDryingPct` = 15 %** — พัดลมดึงความชื้นออกตามความเร็ว (ระบายอากาศ)
  - อากาศที่**เย็นกว่าห้องไม่ทำให้ RH สูงขึ้น**แล้ว (`max(0, …)`); ความร้อนจาก LED/แดดยังทำให้ RH ลดเหมือนเดิม
  - เพื่อให้หมอกยังสู้พัดลมได้: `humidifierGainPct` 25 → **30**, `fanHumidityLoss` 0.6 → **0.3**
- อุณหภูมิเหมือน P48 (พัดลมเย็นกว่าห้องได้ 9 °C) — คำอธิบายพัดลมเปลี่ยนจาก "Cooling pad" เป็น "พัดลมระบายอากาศแรง (ดึงอากาศเย็นภายนอก)" และ**ทำให้อากาศแห้งลง**
- ผลที่ต้องได้ (ตารางใน PHASES P49): เปิดพัดลม 100 % RH ลดลง 6–20 จุดในทุกสถานการณ์ (น้อยสุดตอนเช้าที่ไฟ LED 80 %); ยังคุมได้ทุกสถานการณ์ (18–25 °C และอากาศเหมาะสม) — "ร้อน + แห้ง" ต้อง**เร่งพัดลมคู่กับเปิดหมอก**

### 4.33 P50 — Browser Demo Build (2026-10-25)

ผู้ใช้: "Deploy Publish ระบบ Simulation เล่น Mock PLC ให้คนอื่นทดสอบกลไกเกม" — เลือกแบบ**เล่นในเบราว์เซอร์** (ไม่ต้องมี Server), ปลดล็อก 4 ด่าน

- Build ใหม่ **`npm run build:demo`** → `apps/web/dist-demo/` (Vite `--mode demo`, `base: './'` ใช้ได้ทุก Path) — โหมดปกติ (`npm run dev`/`serve`) ไม่เปลี่ยน
- ในโหมด demo: `LabManager`/`LabSession`/`MockPlcAdapter` ตัวเดียวกับ Server (โค้ดเดิม ไม่ fork) รันในเบราว์เซอร์ผ่าน `apps/web/src/demo/localServer.ts`
  - แทน REST (`/api/...`) ด้วย `localFetch` (เส้นทางและผลลัพธ์เหมือน `api/routes.ts`: commands + zod, history/events + `X-Lab-Run-Id`, scenarios, lab snapshot)
  - แทน WebSocket ด้วย `LocalSocket` (ข้อความ hello / heartbeat / subscribe → snapshot ~5 Hz / event / ping-pong เหมือน `api/ws.ts`)
  - 1 Lab ต่อเบราว์เซอร์ (ผู้ทดสอบแต่ละคนมี Simulation ของตัวเอง ไม่ชนกัน), Mock PLC โหมด Manual, **ปลดล็อกทุกด่าน** (`unlockAllLevels`)
  - ไม่มี PLC จริง/SLMP; รีเฟรชหน้า = เริ่มใหม่ (State อยู่ใน Memory ของแท็บ); แท็บที่ซ่อนอยู่เบราว์เซอร์อาจชะลอ Timer
- ป้าย "🧪 Demo — Simulation ในเบราว์เซอร์ (Mock PLC)" ที่หัวหน้าจอ
- Asset อ้างผ่าน `import.meta.env.BASE_URL` (Mascot sprite, favicon) ให้ทำงานใต้ Path ย่อย
- เผยแพร่ `dist-demo` เป็น Artifact ส่วนตัวบน claude.ai (ผู้ใช้แชร์ลิงก์เอง)

### 4.34 P51 — GitHub Repository + Pages Demo (2026-10-25)

ผู้ใช้: "เปลี่ยนเอาลง GitHub ดีกว่า" — เลือก Repo **Public** `aplab-workshop/green-oak-plant-lab` + **GitHub Pages**, ลบ Artifact บน claude.ai

- `.github/workflows/pages.yml`: push `main` (หรือกดรันเอง) → `npm ci` → `npm run typecheck` → `npm run build:demo` → deploy `apps/web/dist-demo` ไปที่ https://aplab-workshop.github.io/green-oak-plant-lab/
- README มีลิงก์ Demo ด้านบน; Demo ทำงานเหมือน § 4.33 (base `./` จึงอยู่ใต้ `/green-oak-plant-lab/` ได้)
- ไม่ commit `.env`, `node_modules`, `dist`, `dist-demo`, `AP_LAB_Mascot/` (ต้นฉบับรูป)

### 4.35 P52 — Home / Main Menu Overlay (2026-11-24)

ผู้ใช้: หน้า Home แบบ Overlay บนฉาก 3D เดิม สไตล์มินิมอลคล้ายเมนูเกม Code Market แต่โทนขาว + เขียวธรรมชาติ

- เปิดเว็บ → **หน้า Home ก่อนเสมอ** (State ฝั่ง Web เท่านั้น ไม่กระทบ Server/Simulation): ฉาก 3D เดิมเต็มจอ **ซ่อน HUD ทั้งหมด** (Header, แถบบน, การ์ด, Dock, แถบเครื่องมือฉาก, ป้ายเหนือผัก, คำแนะนำการลาก)
- กล้อง: มุมเดิมแต่**เลื่อนภาพให้โรงเรือนเยื้องขวา** (`camera.setViewOffset`) ฝั่งซ้ายว่างสำหรับเมนู; หมุน/ซูมไม่ได้ระหว่างอยู่หน้า Home; ไม่มี Animation กล้องที่เล่นเอง (ฉากยังขับด้วย Snapshot ตามเดิม)
- ซ้ายบน: กล่องชื่อเกมพื้นเขียวเข้ม ตัวอักษรขาว **"GREEN OAK VIRTUAL PLANT LAB"** + คำโปรย **"ดูแลสวนของคุณให้เติบโต"**
- ปุ่มแนวตั้งฝั่งซ้าย 2 ปุ่ม ขนาดใหญ่ มีเงา + Hover:
  1. **Play** (ปุ่มหลักสีเขียว) → ซ่อน Home แสดง HUD ตามปกติ (หน้าภารกิจก่อนเริ่มปลูกของด่านเด้งตามเดิมถ้ารอเริ่ม)
  2. **คู่มือการปลูก** (ปุ่มรองพื้นขาวขอบเขียว) → Modal คู่มือเกมเดิม (เปิดที่แท็บ "ทำอะไรตอนไหน") มีปุ่มปิด (X)/Escape กลับหน้า Home
- ใช้ได้ทั้งโหมด Dev/ห้องเรียนและ Demo (Pages); จอแคบ (มือถือ) เมนูอยู่บนสุด ฉากด้านหลัง

### 4.36 P53 — Living Home Screen (2026-11-24) — ⚠️ ยกเลิกการหมุนกล้องใน P54 (§ 4.37)

ผู้ใช้: ให้หน้า Home "หมุน ๆ มีชีวิตชีวากว่านี้"

- **ข้อยกเว้นกฎ "ภาพ 3D ขับด้วยข้อมูลจาก Server เท่านั้น" (ผู้ใช้สั่ง):** เฉพาะ**กล้อง**บน**หน้า Home** หมุนรอบโรงเรือนช้า ๆ ตามเวลาจริง (**1 รอบ/50 วินาที** คิดจาก dt ไม่ใช่จำนวนเฟรม — เครื่องช้าหมุนเร็วเท่าเครื่องเร็ว) — ไม่ใช่ข้อมูล Simulation; ผัก อุปกรณ์ น้ำ และ Mascot ยังขับด้วย Snapshot เหมือนเดิม; กด Play แล้วกล้องหยุดหมุนและกลับมุมปกติ
- หน้า Home ใช้**แสงกลางวันเต็มที่** (ไม่ตาม Day/Night ของเวลาจำลอง) ให้ฉากสว่างสดใส; HUD ยังใช้ Day/Night ตามเดิม
- เคารพ `prefers-reduced-motion: reduce` — ผู้ใช้ที่ปิด Animation ในระบบจะไม่หมุน

### 4.37 P54 — Home: Still Scene + Waving Mascot (2026-11-24, แทน § 4.36)

ผู้ใช้ลองกล้องหมุน (P53) แล้ว "กระตุก ดูไม่เหมือนเกม" — ฉาก 3D เต็มความละเอียด (เงา 2048, DPR สูง) วาดใหม่ทุกเฟรมจึงไม่ลื่นบนเครื่องทั่วไป; ผู้ใช้เลือก "ฉากนิ่ง + Mascot ทักทาย"

- **เลิกหมุนกล้องหน้า Home** — ยกเลิกข้อยกเว้นกฎ Animation ของ § 4.36 (กลับไปใช้กฎ "ภาพ 3D ขับด้วย Server" เต็มรูปแบบ); คงมุมกล้อง + View offset (P52) และ**แสงกลางวันเต็ม**ของหน้า Home
- **Mascot AP LAB ท่าโบกมือ** (`public/mascot/wave.png` ตัดจาก `AP_LAB_Mascot/6-edited-v2.png`) ยืนข้างปุ่มเมนู เป็น DOM ไม่ใช่วัตถุในฉาก 3D: เด้งขึ้นลงเบา ๆ แบบ Idle ของเกม (CSS keyframes ~2.4 s) พร้อมเงาพื้นที่หดตามจังหวะ — ลื่นทุกเครื่องเพราะไม่ต้องวาดฉาก 3D ใหม่
- `prefers-reduced-motion: reduce` → Mascot นิ่ง; จอแคบ (< 700 px) ซ่อน Mascot ให้ปุ่มเต็มความกว้าง

### 4.38 W1 — Account Database (Milestone W, 2026-11-24)

ฐานข้อมูลของระบบบัญชีผู้เล่น (แผน Milestone W ใน PHASES) — W1 ทำเฉพาะชั้นเก็บข้อมูล ยังไม่มี API/หน้าจอ (W2)

- **ฐานข้อมูลเดียวคือ PostgreSQL:** บน Cloud ใช้ Neon ผ่าน `pg` (D8); ในเครื่อง/เทสต์ใช้ **PGlite** (Postgres ที่รันใน Node แบบ WASM ไม่ต้องติดตั้ง) — SQL ชุดเดียวกันทั้งสองที่ จึงไม่มีความต่างของ Dialect แบบ SQLite ↔ Postgres
- เลือกด้วย `DATABASE_URL`: `postgres://…`/`postgresql://…` = Server จริง, `memory://` = PGlite ในหน่วยความจำ, อย่างอื่น = โฟลเดอร์ข้อมูล PGlite
- **ตาราง:** `invite_codes` (code, max_uses > 0, used_count ≤ max_uses, active, note), `players` (username ไม่ซ้ำ, password_hash, invite_code ที่ใช้สมัคร), `scores` (ผลรอบ: ด่าน, คะแนน, ดาว 0–3, ชนะ/แพ้, น้ำหนัก, เวลาจำลอง/จริง, เวอร์ชัน, นับอันดับหรือไม่ + เหตุผล), `run_logs` (เหตุการณ์ของรอบเป็น JSON array, ด่าน) — `scores`/`run_logs` ไม่ซ้ำต่อ (ผู้เล่น, รอบ) และลบตามเมื่อลบผู้เล่น
- **Migration มีเลขเวอร์ชัน** เก็บใน `schema_migrations` รันซ้ำได้ไม่พัง (ข้ามเวอร์ชันที่ทำแล้ว)
- **สมัคร = ธุรกรรมเดียว:** ใช้สิทธิ์รหัสเชิญด้วย `UPDATE … WHERE active AND used_count < max_uses` (atomic) แล้วสร้างผู้เล่น; ID ซ้ำ → ยกเลิกทั้งธุรกรรม (ไม่เสียสิทธิ์รหัส); ผลเป็น `invite_not_found` / `invite_inactive` / `invite_full` / `username_taken`
- ตัวเลข `count`/`bigint` แปลงเป็น `int` ใน SQL (pg คืน bigint เป็น string)

### 4.39 W2 — Register with Invite Code + Login (Milestone W, 2026-11-24)

- **เปิดระบบบัญชีเมื่อตั้ง `DATABASE_URL`** (ไม่ตั้ง = ปิด: โหมดห้องเรียน/Dev เล่นได้ทันทีเหมือนเดิม) — Server รัน Migration ตอนเริ่ม; `GET /api/auth/config` → `{ enabled }`
- **Demo บน Pages:** เปิดระบบบัญชีเมื่อ build ด้วย `VITE_ACCOUNTS_API` = URL ของ Server บน Cloud (ยังไม่ตั้ง = Demo เล่นได้เลยเหมือนเดิม จนถึง W7)
- **สมัคร** `POST /api/auth/register` `{ username, password, inviteCode }`:
  - ID: ตัวพิมพ์เล็ก a–z, 0–9, `_` ยาว 4–20 (ตัวพิมพ์ใหญ่แปลงเป็นเล็กให้), Password 8–72 ตัว, รหัสเชิญไม่สนตัวพิมพ์/ช่องว่างหัวท้าย
  - ผล: 201 + Token; 400 ข้อมูลผิดรูปแบบ; 409 ID ซ้ำ; 403 รหัสเชิญไม่พบ/ปิดแล้ว/ครบจำนวน (ข้อความไทยบอกเหตุผล)
- **Login** `POST /api/auth/login` `{ username, password }` → Token; ผิด → 401 ข้อความเดียว "ID หรือ Password ไม่ถูกต้อง" (ไม่บอกว่า ID มีหรือไม่)
- `GET /api/auth/me` (`Authorization: Bearer <token>`) → ข้อมูลผู้เล่น (ID, รหัสเชิญ); Token ผิด/หมดอายุ/ผู้เล่นถูกลบ/เปลี่ยน Password แล้ว → 401
- **Token:** ลงชื่อ HMAC-SHA256 ด้วย `AUTH_SECRET` อายุ 7 วัน ผูกกับ Password ปัจจุบัน (รีเซ็ต Password = Token เดิมใช้ไม่ได้); ไม่ตั้ง `AUTH_SECRET` → สุ่มใหม่ทุกครั้งที่ Server เริ่ม (ทุกคนต้อง Login ใหม่หลังรีสตาร์ท) พร้อมคำเตือนใน Log
- **Password:** เก็บเป็น `scrypt` + salt สุ่ม ไม่เก็บ/ไม่ส่ง Password จริง
- **จำกัดการลอง (429 + บอกวินาทีที่ต้องรอ):** Login ผิด 10 ครั้ง/15 นาที ต่อ IP และ 5 ครั้ง/15 นาที ต่อ ID; สมัคร 20 ครั้ง/ชั่วโมง ต่อ IP (กันเดารหัสเชิญ) — `TRUST_PROXY=1` เมื่อรันหลัง Proxy ของ Cloud
- **หน้า Home:** เมื่อระบบบัญชีเปิด ปุ่ม Play ที่ยังไม่ Login → Modal แท็บ "เข้าสู่ระบบ / สมัคร" (P56: มีปุ่มรอง "เล่นโดยไม่ Login" — § 4.47); สำเร็จแล้วเข้าเกมทันที; มุมขวาบนแสดง 👤 ID + ปุ่มออกจากระบบ; Token เก็บใน localStorage ของเบราว์เซอร์ (เปิดใหม่ไม่ต้อง Login จนกว่าจะหมดอายุ)

### 4.40 W3 — Teacher Admin Tools (Milestone W, 2026-11-24)

ครูจัดการระบบบัญชีจากเครื่องตัวเองด้วยคำสั่ง `npm run admin -- …` ซึ่งเรียก **Admin API** ของ Server (ในเครื่องหรือบน Cloud) — ใช้ได้เหมือนกันทั้งสองที่

- **Admin key:** Server ตั้ง `ADMIN_KEY` (ยาว ≥ 16 ตัว) — ไม่ตั้ง/สั้นไป = Admin API ปิด (403); ส่งผิด/ไม่ส่ง = 401; ผิด 10 ครั้ง/15 นาที ต่อ IP = 429; CLI อ่าน `ADMIN_KEY` และ `GOL_API_URL` (ค่าเริ่ม `http://127.0.0.1:<SERVER_PORT>`) จาก `.env` หรือ `--url`
- **คำสั่ง:**
  - `invite create --max <N> [--note <ข้อความ>] [--code <รหัส>]` — ไม่ระบุรหัส = สุ่ม `GO-XXXX-XXXX` (ตัวอักษร/ตัวเลขที่ไม่สับสน เช่น ไม่มี 0/O, 1/I/L)
  - `invite list` — รหัส, ใช้ไป/สูงสุด, เปิด/ปิด, หมายเหตุ
  - `invite close <รหัส>` / `invite open <รหัส>` — ปิดแล้วสมัครเพิ่มไม่ได้ (คนที่สมัครแล้วยังเล่นได้)
  - `player list [--invite <รหัส>]` — ID, รหัสเชิญ, วันสมัคร, เข้าล่าสุด
  - `player reset-password <ID> [--password <ใหม่>]` — ไม่ระบุ = สุ่ม Password ชั่วคราวแสดงครั้งเดียว; Token เดิมของผู้เล่นใช้ไม่ได้ทันที
  - `player delete <ID> --yes` — ลบบัญชี + คะแนน + Log ของคนนั้น
  - `data delete --invite <รหัส> [--with-accounts] --yes` — ลบคะแนน + Log ของทุกคนในรหัสนั้น (เช่น จบเทอม); `--with-accounts` ลบบัญชีด้วย; จำนวนที่ใช้ของรหัสไม่ลดลง
  - `stats` — จำนวนรหัส/ผู้เล่น/คะแนน/Log และขนาดฐานข้อมูล (เทียบกับ 1 GB ของ Neon Free)
- **คำสั่งลบไม่มี `--yes` = แสดงจำนวนที่จะถูกลบเท่านั้น** ไม่ลบจริง
- รหัสเชิญเก็บเป็นตัวพิมพ์ใหญ่เสมอ; ผล Error เป็นข้อความไทยและ Exit code ≠ 0

### 4.41 W4 — Play Log (CSV) (Milestone W, 2026-11-24)

บันทึกว่าผู้เล่นปรับอะไรตอนไหนตลอดรอบ ให้ครูดาวน์โหลดเป็น CSV — ใช้ Event log เดิมของ LabSession (ไม่บันทึกค่า Sensor ทุกวินาที)

- **เก็บอะไร:** ทุกเหตุการณ์ของรอบในหน้า "เหตุการณ์" เดิม — เริ่มเล่น, ปรับอุปกรณ์ (สวิตช์ ON/OFF, LED/พัดลม %), โดส, เปลี่ยน Speed/หยุด/เดินต่อ, เหตุการณ์ของด่าน (รั่ว/ไฟดับ/ร้อน/แห้ง), แถบเตือน, ระยะของผัก, จบรอบ (ชนะ/แพ้ + คะแนน)
- Event มีช่อง **`value`** (ไม่บังคับ) เก็บค่าที่ตั้ง: สวิตช์ `ON`/`OFF`, LED/พัดลม % เป็นตัวเลข, Speed, วินาทีของโดส, คะแนนตอนจบรอบ
- **ส่งขึ้น Server เมื่อ Login อยู่เท่านั้น** (`POST /api/runs/log` + Token) โดย Web:
  - จบรอบ (ชนะ/แพ้) → ส่งทั้งรอบ
  - ออกกลางคัน (เลือกด่านใหม่/Reset/ปิดหน้าเว็บ) หลังกดเริ่มเล่นแล้ว → ส่งพร้อมแถวท้าย "ออกกลางคัน" (`run.abandoned`); ปิดหน้าเว็บส่งแบบ keepalive ได้เมื่อข้อมูลไม่เกิน ~60 KB
  - รอบที่ยังไม่กดเริ่มเล่นไม่ส่ง; รหัสรอบสุ่มฝั่ง Web (UUID) จำไว้ในเบราว์เซอร์ต่อ (Lab, รอบ, เวลา Event แรก) — ส่งซ้ำรอบเดิม = 409 ไม่บันทึกซ้ำ **ยกเว้น** ฉบับเดิมจบด้วย "ออกกลางคัน" จะถูกแทนด้วยฉบับใหม่ (เช่น Reload หน้าเว็บแล้วเล่นรอบเดิมต่อในโหมดห้องเรียน)
  - จำกัด 5,000 เหตุการณ์/รอบ, ข้อความ ≤ 300 ตัว
- **ครูดาวน์โหลด:** `npm run admin -- log export [--invite <รหัส>] [--player <ID>] [--level <ด่าน>] [--out <ไฟล์>]` (Admin API `GET /api/admin/logs.csv`) — ไม่ใส่ `--out` = `play-log-<รหัสหรือ all>-<วันที่>.csv`
- **CSV:** UTF-8 + BOM (Excel อ่านไทยได้), คอลัมน์ `เวลาจริง, ผู้เล่น, รหัสเชิญ, ด่าน, รอบ, วันจำลอง, เวลาจำลอง, ชนิด, รายละเอียด, ค่า`
  - เวลาจริงเป็นเวลาไทย (Asia/Bangkok) `YYYY-MM-DD HH:mm:ss`; รอบ = ลำดับรอบของผู้เล่นในด่านนั้น (1, 2, 3 …); วันจำลอง/เวลาจำลองแบบเดียวกับนาฬิกาในเกม; ชนิดเป็นคำไทย
  - เรียง ผู้เล่น → ด่าน → รอบ → ลำดับเหตุการณ์; ข้อความที่ขึ้นต้นด้วย `= + - @` ใส่ `'` นำหน้า (กันสูตร Excel)

### 4.42 W5 — Score Submission + Plausibility Checks (Milestone W, 2026-11-24)

จบรอบแล้ว Web ส่ง **ผลรอบไปพร้อม Log** (คำขอเดียวกับ § 4.41) — Server ไม่เล่นซ้ำ (D2) แต่ตรวจว่าสมเหตุสมผล; ไม่ผ่าน = เก็บไว้แต่ **ไม่นับอันดับ** พร้อมเหตุผลให้ครูเห็น

- **ผลรอบที่ส่ง:** สถานะ (ชนะ/แพ้), คะแนน, ดาว, น้ำหนักที่เก็บเกี่ยว (g), เวลาจำลองที่ใช้, รอบทดสอบ (เคยใช้ PLC Auto) หรือไม่, เวอร์ชันเกม — **เวลาจริงที่ใช้คำนวณที่ Server** จาก Log (เวลาของ "จบรอบ" − "เริ่มเล่น")
- **ตรวจ (ไม่ผ่านข้อใด = ไม่นับอันดับ, เก็บรหัสเหตุผลทุกข้อ):**
  | รหัส | เงื่อนไขที่ไม่ผ่าน |
  |---|---|
  | `not_level` | ไม่ใช่ด่าน L1–L4 (Free Play หรือด่านที่ไม่รู้จัก) |
  | `test_run` | รอบทดสอบ (ใช้ Mock PLC Auto) |
  | `score_range` | คะแนนไม่ใช่จำนวนเต็ม 0 – 1,500 (1,000 ดูแล + 500 โบนัสเก็บเกี่ยว) |
  | `result_mismatch` | แพ้แต่คะแนน/ดาว ≠ 0, หรือชนะแต่ดาวไม่ใช่ 1–3 |
  | `yield_below_target` | ชนะแต่น้ำหนักรวมน้อยกว่าเป้าน้ำหนักต่อต้นของด่าน |
  | `time_over_limit` | เวลาจำลองที่ใช้ ≤ 0 หรือเกินเวลาของด่าน + 1 ชม. จำลอง |
  | `too_fast` | เวลาจริง < เวลาจำลอง ÷ 1440 × 0.9 − 2 s (เร็วกว่าความเร็วสูงสุดของปุ่ม Speed) |
  | `log_incomplete` | Log ไม่มี "เริ่มเล่น" หรือ "จบรอบ" ที่ตรงกับสถานะ, จบก่อนเริ่ม, หรือคะแนนในแถวจบรอบไม่ตรงกับคะแนนที่ส่ง |
  | `future_time` | เวลาใน Log ล้ำเวลาของ Server เกิน 5 นาที |
- **ส่งซ้ำไม่ได้:** รอบเดิม (ผู้เล่น + รหัสรอบ) มีผลแล้ว = 409 ทั้ง Log และคะแนน; บันทึก Log + คะแนนในธุรกรรมเดียว
- ตอบกลับ `{ saved, score: { ranked, reasons } }`; ออกกลางคันส่ง Log อย่างเดียว ไม่มีคะแนน
- **ครูดู:** `npm run admin -- score list [--invite <รหัส>] [--player <ID>] [--level <ด่าน>] [--unranked]` — ID, ด่าน, ผล, คะแนน, ดาว, น้ำหนัก, เวลาจริง, นับอันดับ/เหตุผล (คำไทย)

### 4.43 W6 — Leaderboard + My Scores (Milestone W, 2026-11-24)

- **ตารางอันดับรายด่าน (L1–L4) ทุกคนที่ Login เห็น** (D5): เฉพาะรอบ **ชนะที่นับอันดับ** (§ 4.42), คนละ 1 แถว = รอบที่ดีที่สุดของคนนั้น
  - เรียง คะแนนมาก → เวลาจริงน้อย → ส่งก่อน; แสดง อันดับ, ID, คะแนน, ดาว, น้ำหนัก, เวลาจริง; ไฮไลต์แถวของตัวเอง
  - แสดง 50 อันดับแรก + แถวของตัวเองต่อท้ายถ้าอยู่นอก 50
  - ตัวกรอง **"ทุกคน" / "กลุ่มของฉัน"** (คนที่สมัครด้วยรหัสเชิญเดียวกับเรา) — **ไม่แสดงรหัสเชิญของใครในตาราง** เพราะรหัสเชิญเป็นความลับที่ใช้สมัคร; ครูกรองตามรหัสใดก็ได้ผ่าน CLI (`score list --invite`)
  - API: `GET /api/leaderboard?level=L1&scope=all|group` (ต้อง Login)
- **คะแนนของฉัน** `GET /api/me/scores` → ต่อด่าน: คะแนน/ดาวดีที่สุด (ชนะที่นับอันดับ), จำนวนรอบที่ชนะ, จำนวนรอบที่ส่งทั้งหมด — ผูกกับบัญชี จึง **Login เครื่องอื่นก็เห็นเหมือนเดิม**
- **หน้าเว็บ (เมื่อ Login):**
  - หน้า Home มีปุ่ม **🏆 ตารางอันดับ** → Modal แท็บด่าน + ตัวกรองทุกคน/กลุ่มของฉัน
  - การ์ดเลือกด่านแสดง **☁️ ดีที่สุดของฉัน** (คะแนน + ดาว) จาก Server ใต้ดาวเดิม
  - หน้าผ่านด่านแสดงผลการบันทึก: "☁️ บันทึกคะแนนแล้ว · อันดับ #N" หรือ "บันทึกแล้วแต่ไม่นับอันดับ: <เหตุผล>" + ปุ่มดูตารางอันดับ
- ดาว/ปลดล็อกด่านในเกมยังเป็นของ Lab เหมือนเดิม (ไม่ย้ายตามบัญชี)

### 4.44 W7 — Cloud Deploy (Render + Neon) (Milestone W, 2026-11-24)

แบ่งเป็น **W7a เตรียม (ไม่ต้องใช้บัญชี Cloud)** และ **W7b Deploy จริง (ผู้ใช้สมัคร/ตั้งค่าบัญชีเอง + อนุญาต push)**

- **Server บน Cloud = บัญชีอย่างเดียว:** `LAB_COUNT=0` (ไม่รัน Simulation/Lab บน Server ฟรี 0.1 CPU — เกมรันในเบราว์เซอร์) และไม่เสิร์ฟหน้าเว็บ (หน้าเว็บอยู่ GitHub Pages)
- **Port:** ใช้ `SERVER_PORT` เท่านั้น — `render.yaml` ตั้ง `10000` (= `PORT` ค่าเริ่มของ Render); ไม่อ่าน `PORT` เพราะเครื่องมือ Dev ตั้ง `PORT` ของหน้าเว็บให้ทั้ง `npm run dev` แล้ว Server ไปชนพอร์ต Vite (แก้ 2026-11-24) — Host `0.0.0.0`
- **CORS:** `CORS_ORIGINS` (คั่นด้วย `,`) = รายชื่อโดเมนที่เรียก API ได้ เช่น `https://aplab-workshop.github.io`; เว้นว่าง = เปิดทุกโดเมนแบบเดิม (LAN/Dev) — โดเมนอื่นไม่ได้รับ Header CORS (เบราว์เซอร์บล็อก)
- **`render.yaml` (Blueprint):** Web Service ฟรี Region Singapore, `npm ci` → `npm start`, Health check `/api/health`, Env: `NODE_VERSION`, `SERVER_HOST=0.0.0.0`, `LAB_COUNT=0`, `TRUST_PROXY=1`, `CORS_ORIGINS`, `AUTH_SECRET` (Render สุ่มให้), `DATABASE_URL` และ `ADMIN_KEY` (ผู้ใช้กรอกเองใน Dashboard — ไม่อยู่ใน repo)
- **GitHub Pages:** Workflow ส่ง Repository variable `ACCOUNTS_API_URL` เป็น `VITE_ACCOUNTS_API` ตอน build Demo — ไม่ตั้ง = Demo เล่นได้เลยไม่ต้อง Login (เหมือนเดิม)
- **หน้าเว็บ:**
  - เชื่อมต่อระบบบัญชีนานเกิน 4 วินาที → บอก "Server กำลังตื่น (แพ็กเกจฟรีหลับเมื่อไม่มีคนใช้) อาจใช้เวลาถึง 1 นาที"
  - แท็บสมัครแสดงนโยบายข้อมูลสั้น ๆ: เก็บ ID, Password (เข้ารหัส), รหัสเชิญ, คะแนนและ Log การเล่น — ไม่เก็บชื่อจริง/อีเมล; ขอให้ครูลบบัญชีได้
- **คู่มือ `docs/DEPLOY.md`:** ขั้นตอนภาษาไทย Neon → Render → GitHub variable → เครื่องครู (`.env`) → ทดสอบครบวงจร, การสำรองข้อมูล (`log export`/`score list` และ pg_dump), นโยบายข้อมูล
- **ก่อน push:** สแกนว่าไม่มีความลับ (`.env`, Connection string, Key) อยู่ใน repo

### 4.45 W8 — Teacher Admin Page on the Web (Milestone W, 2026-11-24)

หน้าเว็บสำหรับครูแทนการพิมพ์ `npm run admin` (CLI ยังใช้คู่กันได้) — ใช้ Admin API เดิม (§ 4.40–4.43) ทั้งหมด

- **เปิดที่ `?admin`** ของหน้าเว็บเดิม เช่น `https://aplab-workshop.github.io/green-oak-plant-lab/?admin` (หรือ `http://<IP>:3001/?admin` ในห้องเรียน) — เป็นหน้าแยก ไม่โหลดเกม/ฉาก 3D
- **ทางเข้าจากหน้าเกม (W8b, ผู้ใช้สั่ง 2026-11-24):** หน้า Home มีลิงก์เล็ก "🧑‍🏫 สำหรับครู" มุมซ้ายล่าง เปิด `?admin` ในแท็บใหม่ (เกมในแท็บเดิมไม่หาย) — แสดงเฉพาะเมื่อระบบบัญชีเปิด; นักเรียนกดได้แต่เข้าไม่ได้ถ้าไม่มี Key
- **เข้าใช้ด้วย `ADMIN_KEY`:** ตรวจกับ Server ทันที (ผิด = ข้อความไทย, ผิด 10 ครั้ง = พักตาม § 4.40); เก็บใน `sessionStorage` เท่านั้น (ปิดแท็บ = ต้องใส่ใหม่), ไม่ใส่ใน URL/localStorage, ไม่แสดงบนจอ; ปุ่ม "ออกจากระบบ"
- ระบบบัญชีปิด (Demo ไม่ได้ตั้ง `VITE_ACCOUNTS_API`/Server ไม่มี DATABASE_URL) → บอกว่าใช้หน้าครูไม่ได้
- **แท็บ:**
  - **รหัสเชิญ** — สร้าง (จำนวนคน, หมายเหตุ, รหัสกำหนดเองหรือสุ่ม), ตาราง รหัส/ใช้ไป/สถานะ/สร้างเมื่อ/หมายเหตุ, ปุ่มคัดลอก, ปิด-เปิด
  - **ผู้เล่น** — รายชื่อ (กรองรหัสเชิญ), รีเซ็ต Password (แสดงรหัสชั่วคราวครั้งเดียว), ลบบัญชี (กดยืนยันพร้อมชื่อ)
  - **คะแนน** — ทุกรอบรวมไม่นับอันดับ + เหตุผลคำไทย, กรองรหัส/ด่าน/ผู้เล่น, ติ๊ก "เฉพาะไม่นับอันดับ"
  - **Log (CSV)** — ดาวน์โหลดไฟล์ตามตัวกรอง รหัส/ผู้เล่น/ด่าน (ชื่อไฟล์แบบเดียวกับ CLI)
  - **ระบบ** — สถานะ Server (เวอร์ชัน, Uptime), จำนวนข้อมูล, ขนาดฐานข้อมูลเทียบ 1 GB, ลบคะแนน+Log รายรหัส (แสดงจำนวนก่อน + ยืนยัน, ติ๊กลบบัญชีด้วยได้)
- **CORS (Server):** อนุญาต `PATCH`/`DELETE` และเปิดให้อ่าน Header `x-run-count`/`retry-after` ข้ามโดเมน (หน้าบน Pages เรียก Server บน Render)

### 4.46 P55 — Back to Home from the Game (2026-11-24)

- แถบบนของหน้าเกม (ซ้ายของ "GREEN OAK GARDEN") มีปุ่ม **🏠 หน้าแรก** กลับไปหน้า Home (§ 4.35)
- กำลังเล่นอยู่และเวลาเดิน → **หยุดเวลาให้ก่อน** (เหมือนกด Pause — ลง Log "หยุดเวลา") ไม่ให้ผักเสียหายระหว่างอยู่หน้า Home; รอบ/ด่าน/คะแนนไม่หาย กด Play แล้วกลับมาที่รอบเดิม (กดเล่นต่อเอง)
- หน้า Home เดิมครบ (Play, คู่มือ, ตารางอันดับ, บัญชี/ออกจากระบบ, ลิงก์สำหรับครู)
- **ผู้ใช้ที่เล่นอยู่ (ผู้ใช้สั่งเพิ่ม):** Login อยู่ → แถบบนของหน้าเกมแสดงป้าย **👤 ID** ข้างปุ่มหน้าแรก (ระบบบัญชีปิด = ไม่แสดง); ออกจากระบบทำที่หน้า Home

### 4.47 P56 — Guest Play (No Login, Nothing Saved) (2026-11-24, แก้ D6)

- หน้าต่าง "เข้าสู่ระบบ / สมัคร" มี **ปุ่มรอง "เล่นโดยไม่ Login"** ใต้ปุ่มหลัก พร้อมคำเตือน "ไม่บันทึกคะแนน/Log และไม่ขึ้นตารางอันดับ" — ปุ่ม Login ยังเป็นปุ่มหลักที่เด่นกว่า
- **Guest ไม่ส่งอะไรขึ้น Server เลย:** ไม่มีคะแนน ไม่มี Log ไม่มีอันดับ (Server ไม่รู้ว่ามี Guest); Simulation รันในเบราว์เซอร์/Lab เหมือนเดิม
- แสดงสถานะชัด: มุมหน้า Home และแถบบนหน้าเกม "👤 ผู้เยี่ยมชม · ไม่บันทึก"; หน้าผ่านด่าน "ไม่ได้บันทึกคะแนน — Login เพื่อขึ้นตารางอันดับ"; ไม่มีปุ่มตารางอันดับ
- หน้า Home มีปุ่ม "เข้าสู่ระบบ" ให้ Guest เปลี่ยนใจได้ — **รอบที่เริ่มเล่นตอนเป็น Guest ไม่ถูกบันทึกย้อนหลัง** แม้ Login ระหว่างรอบ (เริ่มบันทึกรอบถัดไป)
- สถานะ Guest ไม่จำข้ามการรีเฟรช (เปิดใหม่ = ถามใหม่)

### 4.48 P57 — Free Play Closed for Now (2026-11-24)

ผู้ใช้: Free Play (ฝึกเขียน Ladder / ทดลองอิสระ) ยังไม่ได้เริ่มพัฒนาจริง เปิดไว้ผู้เล่นจะเข้าใจผิด

- การ์ด **Free Play** ในหน้าเลือกด่าน **กดไม่ได้** (disabled) แสดงป้าย "🚧 เร็ว ๆ นี้ — ยังไม่เปิดให้เล่น" แทนคำอธิบายเดิม — มองเห็นว่ามีโหมดนี้ในอนาคต แต่ไม่ใช่ปุ่มที่กดแล้วไม่ทำงาน (FR-55)
- โค้ด/คำสั่ง `selectLevel: 'free'` ฝั่ง Server ยังอยู่ (เทสต์/โหมดห้องเรียนเดิมใช้) — ปิดเฉพาะทางเข้าจากหน้าเว็บ

### 4.49 P58 — Game Style + New Home Screen (2026-12-25, แทนหน้าตาใน § 4.35/4.37)

ผู้ใช้: ออกแบบหน้า Home ใหม่ ให้ทั้งโปรเจกต์ดูเป็นเกมมากขึ้น และเอาคู่มือที่ตัวหนังสือเยอะออก (อนุมัติจาก Mockup)

- **ชุดสไตล์เกม** (ใช้ต่อใน P59–P61): ฟอนต์ **Mitr** เก็บในโปรเจกต์ (ไม่โหลดจากเน็ต — ห้องเรียน LAN ใช้ได้), เส้นขอบเขียวเข้ม + เงาทึบ, ปุ่มหลักส้มตามสี Mascot, การ์ดสีครีม; สีอยู่ที่ตัวแปร `--game-*`
- P58 ใช้กับหน้า Home และหน้าต่างที่เปิดจาก Home เท่านั้น; **หน้าตาในเกม (HUD) คงแบบเดิม** (ผู้ใช้สั่ง 2026-12-25)
- **หน้า Home:** ฉาก 3D นิ่ง + แสงกลางวันเดิม, โลโก้ GREEN OAK ตัวใหญ่ + "ภารกิจผู้ดูแลเรือนกระจก", Mascot โบกมือพร้อมคำทัก
  1. ปุ่มหลัก **เริ่มเกม** — ถ้ามีรอบที่กำลังเล่นค้างอยู่ (`game.status = playing`) เป็น **เล่นต่อ**
  2. **ด่าน** — เปิดการ์ดเลือกด่านเดิม เลือกแล้วเข้าเกมทันที
  3. **อันดับ** — เฉพาะเมื่อ Login (เหมือน § 4.43)
- **ปุ่มคู่มือออกจากหน้า Home** (คู่มือในเกมเอาออกใน P60); ปุ่ม "เรื่องราว" เพิ่มพร้อม Prologue ใน P59 (FR-55)
- กติกาบัญชีเดิม (§ 4.39/4.47): เริ่มเกม**และเลือกด่าน**ต้อง Login หรือเลือกเล่นแบบ Guest ก่อนเมื่อระบบบัญชีเปิด — Login เสร็จแล้วไปต่อยังสิ่งที่กดไว้; ระหว่างเชื่อมต่อ/ผิดพลาดกดไม่ได้และแสดงข้อความเดิม
- จอแคบ (< 700 px): โลโก้บน ปุ่มล่าง ต้นผักอยู่ช่องกลาง, Mascot ย่อส่วนอยู่เหนือปุ่ม (เดิมซ่อน) ไม่มีคำทัก; `prefers-reduced-motion` → Mascot นิ่ง

### 4.50 P59 — Prologue (2026-12-25)

ผู้ใช้: ให้ผู้เล่นอ่านเรื่องสั้น ๆ ก่อนเริ่ม เพื่อปูพื้นฐานและดึงเข้าสู่บทบาท

- **เนื้อเรื่อง 4 ประโยค** พูดโดย Mascot "AP" ในกล่องคำพูดบนฉากเรือนกระจก: ทักทาย → ผู้เล่นรับช่วงเป็นผู้ดูแลฝึกหัด → คุมน้ำ แสง อากาศ → AP จะแอบป่วนเพื่อทดสอบ (อธิบายว่าทำไม Mascot ถึงเตะถัง/ปิดไฟ)
- **ขึ้นเองครั้งแรกครั้งเดียว** หลังผ่าน Login/Guest เมื่อกด เริ่มเกม หรือ ด่าน แล้วไปต่อยังสิ่งที่กดไว้; จำใน Browser (`gol.prologue.v1`) ไม่ส่งขึ้น Server; มีรอบที่เล่นค้างอยู่ (เล่นต่อ) ไม่ขึ้น
- ดูซ้ำได้จากปุ่ม **🎬 เรื่องราว** บนหน้า Home ดูจบกลับมาหน้า Home (ไม่ต้อง Login)
- แตะที่ใดก็ได้/Enter/Space = ถัดไป, ← ย้อน, → ถัดไป, ปุ่ม **ข้าม**/Esc = จบทันที; ข้อความขึ้นทั้งประโยค ไม่บังคับรอ
- **เวลาจำลองไม่เดินระหว่างอ่าน:** รอบใหม่อยู่สถานะ `ready` อยู่แล้ว; ถ้าเปิดเรื่องราวขณะรอบกำลังเดิน สั่ง `pause` ก่อน (เหมือน § 4.46)

### 4.51 P60 — Role Brief, In-game Guide Removed (2026-12-25, แทนส่วนคู่มือ/Briefing ใน § 4.17)

ผู้ใช้: คู่มือตัวหนังสือเยอะเกิน เอาออก และให้ผู้เล่นรู้บทบาทก่อนเริ่ม

- **Role Brief** แทนหน้าต่าง "ภารกิจก่อนเริ่มปลูก" (เด้งครั้งเดียวต่อรอบเมื่อ `ready` เหมือนเดิม): ตำแหน่ง, ชื่อด่าน, เรื่องราว 1 ประโยค, เป้า/เวลา/อุปกรณ์ที่คุม, **สิ่งที่ต้องทำไม่เกิน 3 ข้อ**, เกณฑ์ 3 ดาว 1 บรรทัด, ปุ่ม **รับภารกิจ** (= เริ่มปลูก)
- ตำแหน่ง: L1 ผู้ดูแลฝึกหัด → L2 นักปรุงปุ๋ย → L3 ผู้คุมอากาศ → L4 หัวหน้าเรือนกระจก
- **ตัวเลขทุกตัวมาจาก Server** (`LevelInfo`); ข้อความ Brief ห้ามมีตัวเลข ให้อ้างแถบเขียวบนหน้าปัด (§ 4.14) แทน
- ปิดการ์ดโดยไม่เริ่มได้ (X/Esc) แล้วกด "เริ่มปลูก" บนแถบบนทีหลัง; อ่านซ้ำได้จาก Dock **ภารกิจ** (อยู่เหนือ Scenario เดิม)
- **ลบคู่มือในเกม** (ปุ่ม Dock, ลิงก์ใน Briefing, 5 แท็บ); คงการ์ดอุปกรณ์เมื่อคลิกในฉาก (ปัญหา/ผลดี/ระวัง), หน้าปัด, แถบเตือน และข้อความผู้ช่วย; `docs/GAME-GUIDE.md` คงไว้สำหรับครู
- HUD ส่วนอื่นไม่เปลี่ยน

### 4.52 P61 — Level Map (2026-12-25, แทนการ์ดเลือกด่านของ P24b)

ผู้ใช้: ไม่ทำหน้าชนะ/แพ้ ให้แผนที่บอกว่าแต่ละด่านคืออะไร เล่นยังไง และพาผู้เล่นเข้าถึงบทบาท

- **แผนที่** (จากปุ่มด่านบนหน้า Home และแถบบนในเกม): เส้นทาง 4 จุด แต่ละจุดมีไอคอน ตำแหน่ง และดาวดีที่สุด; จุดที่ล็อกเป็น 🔒
- แตะจุด = **ดูรายละเอียดอย่างเดียว** ไม่รีเซ็ตรอบที่เล่นอยู่ (เดิมแตะการ์ดแล้วเริ่มใหม่ทันที); ด่านที่ล็อกอ่านได้แต่ปุ่มเริ่มกดไม่ได้
- รายละเอียดด่าน: **AP พูดกับผู้เล่นในบทบาทนั้น**, เป้า/เวลา/อุปกรณ์ (จาก Server), **เล่นยังไง 3 คู่ "เห็นแบบนี้ → ทำแบบนี้"** อ้างหน้าปัดและปุ่มที่มีจริงในด่านนั้น, เกณฑ์ 3 ดาว, คะแนนของฉันเมื่อ Login
- ปุ่ม: ด่านที่กำลังเล่น = **เล่นต่อ** + เริ่มใหม่; ด่านอื่น = **เริ่มด่าน** (เตือนถ้ามีรอบค้าง); เริ่มจากแผนที่แล้วเข้าเล่นทันที ไม่เด้ง Role Brief ซ้ำ (§ 4.51 ยังเด้งเมื่อเริ่มจากทางอื่น)
- เปิดแผนที่ระหว่างเล่น = เวลาหยุดให้อ่าน ปิดแล้วเดินต่อเอง
- Free Play คงปิดตาม § 4.48; หน้าผ่านด่าน/Game Over และ HUD ไม่เปลี่ยน

### 4.53 P63 — Original Home Look + Levels and Story (2026-12-25, แทนหน้าตาใน § 4.49)

ผู้ใช้: หน้า Home แบบเดิมสวยกว่า ให้ใช้แบบเดิมแล้วเพิ่มปุ่มด่านกับเรื่องราว

- คืนหน้าตาเดิมของ § 4.35/4.37: ป้ายเขียว "GREEN OAK VIRTUAL PLANT LAB", ปุ่ม **Play** สีเขียว, Mascot โบกมือ (ไม่มีคำทัก), จอแคบเมนูอยู่บนและซ่อน Mascot; หน้าต่าง Login คืนแบบเดิมด้วย
- ใต้ Play เป็นปุ่มรองสไตล์เดิม 2 ปุ่มในแถวเดียว: **ด่าน** (แผนที่ § 4.52) และ **เรื่องราว** (Prologue § 4.50) แทนที่ปุ่มคู่มือ; **ตารางอันดับ** เมื่อ Login เหมือนเดิม
- คงพฤติกรรมจาก § 4.49: มีรอบค้าง = **เล่นต่อ**, Login/Guest ก่อนแล้วไปต่อยังสิ่งที่กดไว้, Enter เริ่มได้
- Prologue, การ์ดภารกิจ, แผนที่ด่าน คง Layout เดิม แต่**ปุ่มใช้สีเขียวและทรงเดียวกับหน้า Home** (ผู้ใช้ 2026-12-25 — เดิมปุ่มส้มขอบเข้ม)

### 4.54 P64 — EC Reading When the Tank Is Empty (2026-12-25)

ปัญหา: ถังว่าง (เช่น ตอนเริ่มด่าน 1) หน้าจอแสดง EC ราว 80 mS/cm เพราะ EC = มวลเกลือ ÷ ปริมาตรน้ำที่เกือบเป็น 0

- **หัววัด EC พ้นน้ำ** เมื่อระดับน้ำต่ำกว่า **21 %** (ปลายหัววัดในฉาก 3D สูง 4.2 cm จากก้นถัง 20 cm) → หน้าจอแสดง **"—"** แทนตัวเลข สถานะเป็นกลาง (ไม่ขึ้นสีแดง/เข็มไม่ชี้)
- ใช้ทุกจุดที่แสดง EC: การ์ดสภาพแวดล้อม, แผง Sensors, การ์ดหัววัดในฉาก, หน้าปัด EC ของด่าน, กราฟ EC (เว้นช่วง), เรื่องเล่าตอนแพ้ และแถบเตือน EC (ไม่แสดงขณะหัววัดพ้นน้ำ)
- **เปลี่ยนเฉพาะการแสดงผล:** Model, Nutrient stress, คะแนน, Auto-pause, เหตุการณ์ใน Timeline, Log CSV และค่าที่ส่งเข้า PLC (D105) เหมือนเดิม; pH แสดงตามเดิม

### 4.55 P65 — Videos in the Game (2026-12-25)

ผู้ใช้อัปโหลดวิดีโอแนะนำเกม 9 ตอนไว้บน YouTube แบบ Unlisted และให้เปิดดูในเกมได้

| จุดในเกม | วิดีโอ |
|---|---|
| การ์ดภารกิจ (ตอนเริ่มด่าน และจาก Dock ภารกิจ) ปุ่ม "ดูวิธีเล่น" | คลิปของด่านนั้น (EP3 Level 1–4) |
| แผนที่ด่าน ข้างหัวข้อ "เล่นยังไง" ปุ่ม "ดูวิธีเล่น" (เพิ่ม 2026-12-25) | คลิปของด่านที่แตะดูอยู่ รวมด่านที่ยังล็อก |
| หน้าเรื่องราว ปุ่ม "ดูเป็นวิดีโอ" | EP1 |
| หน้า Home ปุ่มรอง "วิดีโอ" → รายการ | EP1, EP2, EP3 (รวมทุกด่าน), EP4A, EP4B |

- เล่นในหน้าต่างซ้อนในเกม เริ่มเล่นเมื่อผู้เล่นกดปุ่มดูเท่านั้น; ปิดได้ทุกเมื่อ (ปุ่มปิด / คลิกนอกกรอบ / Esc) เสียงหยุดทันทีและกลับที่เดิม
- **เวลาจำลองหยุดระหว่างดู** แล้วเดินต่อเมื่อปิด เฉพาะรอบเดิมที่หน้าต่างวิดีโอเป็นคนหยุด (กติกาเดียวกับแผนที่ด่าน § 4.52)
- ไม่โหลดอะไรจาก YouTube จนกว่าจะกดดู และใช้โดเมน `youtube-nocookie.com`; มีลิงก์ "เปิดใน YouTube" สำรองเสมอ (ดูวิดีโอต้องต่ออินเทอร์เน็ต)
- ซับอัตโนมัติของ YouTube ต้องไม่ขึ้นเองทับซับที่ฝังในคลิป (Player ตั้งเป็นภาษาอังกฤษ)
- ด่านที่ไม่มีวิดีโอจะไม่มีปุ่ม (FR-55); รหัสวิดีโออยู่ไฟล์เดียว `apps/web/src/game/videos.ts`
- ไม่เปลี่ยน HUD และปุ่มเดิมบนหน้า Home (จอเตี้ยกว่า 680 px บีบระยะห่างเพื่อให้ปุ่มครบทุกแถว)

## 5. Functional Requirements

รหัส `FR-xx` ใช้อ้างอิงใน Test และ Commit, คอลัมน์ **M** = Milestone ที่ต้องทำเสร็จ

### 5.1 Simulation Core

| ID | Requirement | M |
|---|---|---|
| FR-01 | Simulation ใช้ **Fixed Time-Step** (ค่าเริ่มต้น `dt = 1 s` เวลาจำลอง) และผลลัพธ์ไม่ขึ้นกับ FPS ของ Browser หรือ Tick Rate ของ Server | M1 |
| FR-02 | แยก **Real Time** กับ **Simulated Time** และรองรับ Speed 1x / 60x / 360x / 1440x / 3600x (P20), Pause, Resume, Reset | M1 |
| FR-03 | **Water Mass Balance**: `dV/dt = Q_refill − ΣT_plant − E_evap` และ Volume ต้องอยู่ในช่วง `[0, V_max]` (น้ำเกินถือว่าล้น) | M1 |
| FR-04 | Refill Pump ON แล้วระดับน้ำเพิ่มขึ้นและ Water Flow > 0 ส่วนปั๊ม OFF แล้ว Flow = 0 | M1 |
| FR-05 | LED Brightness 0–100% ควบคุม PPFD ของแต่ละต้นตามตำแหน่ง (Position Factor) และ **DLI** สะสมจาก PPFD ตามเวลาจำลอง (Reset ตอนเที่ยงคืนเวลาจำลอง) | M1 |
| FR-06 | Air Temp / RH เปลี่ยนแบบ First-Order ตาม Fan, Humidifier, LED Heat และ Ambient ไม่กระโดดทันที | M1 |
| FR-07 | **VPD** คำนวณจาก Air Temp และ RH (Tetens) และแสดงว่าเป็นค่าประมาณจากอากาศ | M1 |
| FR-08 | **EC** คำนวณจาก Salt Mass / Volume ทำให้น้ำระเหยแล้ว EC เพิ่ม Refill แล้วเจือจาง และ Nutrient A+B เพิ่ม Salt Mass | M1 |
| FR-09 | pH ใช้ Empirical Drift อย่างง่าย และ**ห้าม**ทำให้เข้าใจว่า Nutrient A/B ควบคุม pH ได้แม่นยำ | M1 (basic) / M2 |
| FR-10 | Power Consumption = ผลรวม Rated Power ของ Actuator ที่ทำงาน (LED ตาม Brightness) | M1 |
| FR-11 | ค่า Sensor มาจาก State ของ Model เท่านั้น อาจมี Noise เล็กน้อยได้แต่ต้องไม่ใช่ค่าสุ่มล้วน | M1 |

### 5.2 Plant Behavior

| ID | Requirement | M |
|---|---|---|
| FR-20 | Plant แต่ละต้นมี State ของตัวเอง: Age, Growth Stage, Biomass, Leaf Count, Leaf Area, Root Length, Hydration, Water/Light/Nutrient Stress, Root Health, Accumulated Damage, Health Score | M1 (โครงครบ) |
| FR-21 | ทุกต้นใช้น้ำในถังเดียวกัน แต่ PPFD ต่างกันได้ตามตำแหน่ง | M1 |
| FR-22 | **Root Water Access**: สัดส่วนรากที่แช่น้ำขึ้นกับ Water Level เทียบกับ Root Length ทำให้ต้นที่รากสั้นขาดน้ำก่อน | M1 |
| FR-23 | **Water Stress** เพิ่มขึ้นเมื่อ Uptake < Demand ต่อเนื่อง และลดลงเมื่อน้ำกลับมาพอ (Recovery) | M1 |
| FR-24 | **Accumulated Damage** เพิ่มเมื่อ Stress เกิน Threshold นาน เป็นค่าถาวรที่ลดลงไม่ได้ และจำกัด Health/Growth สูงสุดที่ฟื้นได้ | M1 |
| FR-25 | Growth ขึ้นกับ Light, Water, Temperature และ Damage (M1 เป็นสูตร Logistic อย่างง่าย) | M1 (basic) / M2 |
| FR-26 | Light Stress จากแสง + ความร้อน + น้ำสะสม (**ห้าม**เหี่ยวทันทีเพียงเพราะ PPFD สูง), Low Light, Nutrient (EC/pH), Root Stress (Water Temp, Level, Air Pump → Estimated O₂) | M2 |
| FR-27 | พารามิเตอร์ทั้งหมดอยู่ในไฟล์ Config แยก พร้อมหน่วยและคำอธิบาย | M1 |

### 5.3 PLC Communication

| ID | Requirement | M |
|---|---|---|
| FR-30 | `PlcAdapter` interface เดียวสำหรับ Mock และ SLMP ประกอบด้วย `connect`, `writeSensors`, `readCommands`, `status` | M1 (interface + mock) |
| FR-31 | Gateway **เขียน**เฉพาะ Sensor Registers (D100–D112, D120) และ**อ่าน**เฉพาะ Command Devices (M100–M106, D200) **ห้ามเขียน M Device เด็ดขาด** | M1 (บังคับใน interface) / M3 |
| FR-32 | Command ที่อ่านได้ต้องมี Timestamp หาก Command เก่ากว่า `COMMAND_TIMEOUT` ให้ Simulation เข้า **Fail-safe** (Actuator ทั้งหมด OFF ยกเว้น Air Pump ON) และบันทึก Event | M1 (logic) / M3 |
| FR-33 | ตรวจ Range ของค่าก่อนเขียน (Clamp ใน INT16) และตรวจ Range ของ D200 (0–100) ที่อ่านกลับ | M1 |
| FR-34 | SLMP 3E Frame (Binary) ผ่าน TCP, Batch Read/Write, Timeout, Auto-Reconnect, Heartbeat, Poll 500 ms (ปรับได้) | M3 |
| FR-35 | Browser **ห้าม**เชื่อม PLC โดยตรง Gateway ทำงานบน Server ใน LAN เท่านั้น | M1 (โดยโครงสร้าง) |

### 5.4 Lab & Real-time

| ID | Requirement | M |
|---|---|---|
| FR-40 | `LabSession` แต่ละ Lab มี Clock, Environment, Plants, Adapter, Event Log ของตัวเอง และ Lab หนึ่งเปลี่ยน State ของอีก Lab ไม่ได้ | M1 (backend) / M4 (UI) |
| FR-41 | WebSocket ส่ง Snapshot ของ Lab ที่ Subscribe (~5 Hz) และ Client สั่งงานผ่านข้อความที่ผ่าน Validation | M1 |
| FR-42 | Reset Lab หนึ่งไม่กระทบ Lab อื่น | M1 |
| FR-43 | Event Log บันทึก: Actuator เปลี่ยนสถานะ, Stress เกิน Threshold, Damage เริ่มเกิด, Comm Status, Reset, Speed Change | M1 |

### 5.5 Frontend

| ID | Requirement | M |
|---|---|---|
| FR-50 | Student Dashboard: Header + ฉาก 3D/2D เป็นพื้นที่หลัก, HUD คะแนน/สภาพแวดล้อม/ต้นที่เลือก; เปิดรายละเอียด Sensors, Actuators, Plant, Scenario, Timeline และ Chart ทีละแผงได้ (ปรับ Layout ตาม P17) | M1/P17 |
| FR-51 | 3D Viewer: Orbit 360°, Zoom, Pan, คลิกเลือกต้น, คลิก Actuator ดูสถานะและ Address PLC | M1 |
| FR-52 | Toggle Roots, Cutaway/Transparent Tank, Day/Night, Low Graphics Mode | M1 |
| FR-53 | Visual ของพืชมาจาก State ผ่าน Mapping Function: Droop, Curl, Color, Scale, Root Length, Wilt/Recovery แบบ Interpolate ลื่นไหล | M1 (droop/wilt/color/size/root) / M2 (curl) |
| FR-54 | ระดับน้ำ 3D ตรงกับ Water Level จริง ส่วน Animation ของ Fan, ฟองอากาศ และ LED ต้องตรงกับสถานะ Actuator | M1 |
| FR-55 | ปุ่มทุกปุ่มต้องทำงานจริง ห้ามมี Placeholder ที่กดแล้วไม่เกิดอะไร (ฟีเจอร์ที่ยังไม่มีไม่ต้องแสดง) | M1 |
| FR-56 | UI ใช้ศัพท์เทคนิคภาษาอังกฤษ คำอธิบายภาษาไทย และใช้โทน White / Light Gray / Emerald / Dark Slate | M1 |
| FR-57 | Teacher Dashboard: Grid Lab 01–10, Status, Health, Water, Scenario, Alarm, ส่งโจทย์, Reset | M4 |

## 6. Non-Functional Requirements

| ID | Requirement |
|---|---|
| NFR-01 | ทำงานบน PC ห้องเรียนทั่วไป มี Low Graphics Mode และ 3D ≥ 30 FPS บน Integrated GPU (Low mode) |
| NFR-02 | Server รับ 10 Lab ที่ 360x ได้โดย CPU ไม่เกิน 1 core (ประมาณ 3,600 steps/s รวม) |
| NFR-03 | Calculation ของพืช (`sim-core`) **ไม่ import** อะไรจาก React/Three.js และทดสอบได้ด้วย Node ล้วน |
| NFR-04 | เปลี่ยน `SensorProvider` (Simulated → Real) และ `PlcAdapter` (Mock → SLMP) ได้โดยไม่แก้ 3D Renderer |
| NFR-05 | Server ใช้ใน LAN เท่านั้น ไม่เปิด PLC สู่ Public Internet และ Bind host ผ่าน `.env` |
| NFR-06 | TypeScript `strict` ทั้ง Repo, Unit Test ด้วย Vitest และ `npm test` ต้องผ่านก่อน Commit จบ Phase |
| NFR-07 | ติดตั้งและรันบน Windows ด้วย Node.js ≥ 20 (เครื่องพัฒนาใช้ v24.14) |

## 7. Simulation Time & PLC Timer Limitation

PLC จริงนับ Timer (T/ST) ตาม **เวลาจริง** แต่ Simulation เร่งได้ถึง 360x

**ตัวอย่างปัญหา:** Ladder สั่ง Refill Pump 10 วินาทีด้วย Timer ที่ 360x จะเท่ากับปั๊มทำงาน 1 ชั่วโมงในโลกจำลอง

**แนวทาง:**
- บทเรียนที่ Logic ขึ้นกับ Timer ให้รันที่ **1x** และ UI แสดงคำเตือนเมื่อเร่งเวลาขณะต่อ PLC จริง
- บทเรียนแบบ Threshold/Hysteresis (เช่น Refill ตามระดับน้ำ) เร่งเวลาได้ เพราะ Logic ไม่ขึ้นกับเวลา
- Refill flow rate ในโหมดเร่งต้องเลือกให้ Hysteresis ยังทำงานได้ ไม่ใช่น้ำเต็มภายใน Poll เดียว (ตรวจใน M3)
- **Real Control Mode ห้ามเร่งเวลา** (Phase 2)

## 8. Acceptance Criteria — Milestone 1

M1 ผ่านเมื่อทุกข้อเป็นจริง (ข้อที่มี 🧪 ต้องเป็น Automated Test)

- [x] AC-01 🧪 ระดับน้ำลดลงตามเวลาเมื่อ Refill OFF (FR-03)
- [x] AC-02 🧪 Refill Pump ON ทำให้ระดับน้ำเพิ่มขึ้นและไม่เกิน 100% (FR-03, FR-04)
- [x] AC-03 🧪 เมื่อรากขาดน้ำนานพอ Water Stress เพิ่มขึ้นและ Hydration ลดลง (FR-22, FR-23)
- [x] AC-04 🧪 เมื่อเติมน้ำทันเวลา Water Stress ลดลงและ Damage ≈ 0 (FR-23)
- [x] AC-05 🧪 เมื่อขาดน้ำนานเกิน Threshold Damage > 0 และหลังเติมน้ำแล้ว Damage ไม่ลดลง (FR-24)
- [x] AC-06 🧪 LED Brightness มีผลต่อ PPFD และ DLI (0% → PPFD 0, DLI ไม่เพิ่ม) (FR-05)
- [x] AC-07 🧪 ผลลัพธ์เท่ากัน (ภายใน tolerance) ไม่ว่าจะเดิน 3600 step ทีละ 1 หรือแบ่งเป็นหลาย Tick (FR-01)
- [x] AC-08 🧪 Lab 01 เปลี่ยนแปลงหรือ Reset แล้ว State ของ Lab 02 ไม่เปลี่ยน (FR-40, FR-42)
- [x] AC-09 🧪 Integration: Sim → MockPlc(auto) → Sim รักษาระดับน้ำอยู่ในช่วง Hysteresis ได้ใน 3 วันจำลอง
- [x] AC-10 🧪 Command หมดอายุ → Fail-safe ทำงานและ Simulation ยังเดินต่อ (FR-32)
- [x] AC-11 🧪 Adapter ไม่มีทางเขียน M Device (Type-level และ Runtime guard) (FR-31)
- [x] AC-12 เปิดเว็บแล้วเห็น 3D ถัง + ผัก 6 ต้น และค่า Sensor อัปเดต Real-time
- [x] AC-13 ปิด Refill และเร่ง 360x แล้วเห็นน้ำลด ใบตก จนเหี่ยว จากนั้นเปิด Refill แล้วเห็นใบฟื้น (ต้นที่เสียหายมากฟื้นไม่เต็ม)
- [x] AC-14 Interaction ครบตาม FR-51, FR-52 และไม่มีปุ่ม Placeholder
- [x] AC-15 `npm install` → `npm run dev` ตาม README ภาษาไทยได้บนเครื่อง Windows สะอาด

### 8.1 Acceptance Criteria — Milestone 2

ทุกการทดสอบ Model ใช้ Seed 7, ไม่มี Sensor noise เข้ามาคำนวณ, Fixed step 1 s เว้นแต่ระบุ; เปรียบเทียบค่าคงที่ด้วย absolute tolerance 1e-9, ผลสมการต่อเนื่อง 1e-6 และใช้ช่วงตัวเลขด้านล่างสำหรับพฤติกรรมสะสม

- [x] AC-16 🧪 **P9 / FR-26:** ต้นเริ่ม Hydration 1, Damage 0, น้ำถึงราก, PPFD 650, Air 24 °C, VPD 1; หลัง 1 s Light Stress < 0.001 และ Hydration = 1; หลัง 6 h Stress > 0.9; เปลี่ยนเป็น PPFD 250 ต่อ 12 h แล้ว Stress < 0.05
- [x] AC-17 🧪 **P9 / FR-21, FR-25, FR-26:** PPFD 400 ที่ 32 °C หรือ Hydration 0.4 มี Light Stress มากกว่า 24 °C/Hydration 1 หลัง 2 h; ต้นกลางได้รับ Stress มากกว่าต้นมุมเมื่อ LED 100%; PPFD 50 ให้ Biomass น้อยกว่า 250 หลัง 3 วัน ที่น้ำ/อุณหภูมิเท่ากัน
- [x] AC-18 🧪 **P9 / FR-05, FR-26:** Photoperiod PPFD 250 เวลา 06–22 นาน 3 วัน ให้ Damage/Light Stress = 0 เมื่อไม่มี Stress อื่น; PPFD 0 นาน 8 h ไม่เพิ่ม Biomass หรือ DLI; ข้ามเที่ยงคืน 1 s ย้าย DLI วันนี้ไปเมื่อวาน และ Light Stress ไม่ถูก Reset
- [x] AC-19 🧪 **P10 / FR-25, FR-26:** EC 1.2/pH 6 เป็น Control; แยก EC 0/3.2 ที่ pH 6 และ pH 4/9 ที่ EC 1.2 ใน Plant fixture 24 h: Nutrient Stress > 0.95 เทียบ Control = 0 และ Biomass ต่ำกว่า Control; กลับสู่ EC 1.2/pH 6 ต่อ 48 h แล้ว Stress < 0.02 โดยไม่กระโดดเป็นศูนย์
- [x] AC-20 🧪 **P10 / FR-09:** pH เริ่ม 6 ไม่มี Refill/Dose หลัง 1 วัน = 6.0786939 ± 1e-6 และ 30 วัน = 6.2 ± 1e-6; เริ่ม pH 4/9 ต้องเข้าใกล้ 6.2 จากคนละด้าน; Refill 10 L ลงใน 20 L ดึง pH ไปทาง 7.2, Dose A/B ลด pH ตาม Config และอยู่ใน [4,9]; รัน Simulation 30 วันด้วยการดูแลตามด้านล่าง pH อยู่ใน [5.5,6.8]
- [x] AC-21 🧪 **P10 / FR-08, FR-26:** Simulation แยก Initial EC/pH แล้ว Stress แตกต่างภายใน 24 h; ไม่มีการแก้ Salt mass เพื่อดึง EC เข้าช่วง; ทดสอบ Evaporation, Uptake, Refill และ Dose ยังคงผ่าน และ Model ได้ EC/pH จาก Environment จริง ไม่ใช่ Sensor noise
- [x] AC-22 🧪 **P11 / FR-26:** ถัง 85%, Water 24 °C, Oxygen เริ่ม 0.95; ปิด Air Pump 12 h แล้ว Oxygen < 0.21 เทียบ ON = 0.95; เปิดใหม่ 6 h แล้ว > 0.9; 32 °C ให้ค่าต่ำกว่า 24 °C และแต่ละ Step เปลี่ยน < 0.001
- [x] AC-23 🧪 **P11 / FR-22, FR-26:** Simulation ห้อง 24 °C คงที่ ไม่มี LED heat, LED 60%, น้ำ 85% เปรียบเทียบ Air Pump OFF/ON 24 h: OFF มี Root Health < 0.6, Supply ratio ต่ำกว่า ON, น้ำยังถึงราก; เปิดใหม่ 24 h Root Health > 0.9; Pump ON ไม่ช่วยรากที่พ้นน้ำให้ดูดน้ำได้
- [x] AC-24 🧪 **P11 / FR-03, FR-22, FR-26:** ถังแห้ง, ถัง 1%, รากสั้น/ยาว: State ทุกค่าต้อง finite, Oxygen/Root Health/Supply อยู่ใน [0,1], น้ำไม่ติดลบ; Uptake สะสมไม่เกินน้ำเริ่มต้น + น้ำเติม (tolerance 1e-9 L); ถังแห้งให้ Oxygen target และ Root access = 0 รวมรากยาวเกินความสูง Net Pot; Reset คืน State เดิมตาม seed
- [x] AC-25 🧪 **P12 / FR-24, FR-25:** Healthy reference 30 วัน (LED 80% 06–22, Refill <70%, Fan >25 °C, A+B เมื่อ EC <1.0, Air Pump ON) Biomass เฉลี่ย 70–150 g, Damage <0.01; หลาย Stress โตช้ากว่า Control; Plant fixture PPFD 650 ที่ 24 °C/น้ำพอ 1.5 h แล้วลดเป็น 250 มี Damage <0.01, ปล่อย 24 h มี Damage >0 และไม่ลดตลอด Recovery 48 h; Health ≤ 100·(1−Damage) ทุกกรณี; Stress รุนแรงต่อเนื่องอาจทำให้ Hydration ลดภายหลังผ่าน Damage cap แม้น้ำพอ (AC-16 ห้ามเหี่ยวทันที ไม่ได้ห้ามผลเสียระยะยาว)
- [x] AC-26 🧪 **P12 / FR-01, FR-02:** Seed/Command schedule ตามเวลาจำลองเดียวกัน 24 h ที่ 1x/60x/360x และแบ่ง Tick ต่างกันให้ State เท่ากัน ±1e-9; Pause 10 s จริงไม่เปลี่ยน Model; Reset คืนค่าเริ่มต้น
- [x] AC-27 🧪 **P13 / FR-40–FR-43:** Snapshot/History ตรง State ณ เวลาบันทึก ±1e-9, ทดสอบสอง Lab 24 h ไม่ปะปน; Stress ข้าม 0.3/0.15 ให้ Event อย่างละหนึ่งครั้ง; History เก็บทุก 600 s สูงสุด 2016 จุด (14 วัน), รัน 15 วันไม่เกินเพดาน; Pause ไม่เพิ่ม sample, Reset ล้างรอบเก่า; PLC guard และ Fail-safe ผ่าน
- [x] AC-28 **P14 / FR-53, FR-55:** Browser แสดง 6 ต้นและเลือกต้น/ช่วง 6 h, 24 h, 14 วันได้; กราฟและ Diagnostics ตรง Payload ตามความละเอียดที่แสดง; Curl จาก Light Stress 0 → 1 เพิ่มตาม Mapping test ขณะที่ Droop ไม่เปลี่ยนเมื่อ Hydration/Damage คงเดิม; ตรวจ 3D/2D/Low/Reset/ข้อมูลว่าง/สลับ Lab ทุก Control ทำงาน
- [x] AC-29 **P15 / NFR-06, NFR-07:** AC-16…28 ผ่าน, tests/typecheck/build ผ่าน และทำตามคู่มือการทดลองทุกกลไกได้ในโหมดห้องเรียนบน Windows; บันทึก Browser checks และข้อจำกัดก่อน tag m2 — tests 154/154; ดู [หลักฐานและขั้นตอน](M2-ACCEPTANCE.md) ซึ่งแยก Browser กับ Controlled fixtures ชัดเจน; LAN ตรวจบนเครื่อง Server ผ่าน IP ตัวเอง ยังไม่ตรวจเครื่องนักเรียนอีกเครื่อง

### 8.2 Visual Polish หลัง M2

- [x] AC-32 **P18:** พัดลมมีใบโค้งแผ่จากแกนถึงช่องกรอบดำ เห็นได้จากทั้งสองด้าน; ไม่มีวงแหวนสีขาวเดิม; การคลิกข้อมูลและคำสั่ง M100 เดิมทำงาน; ลูกศรลมเฉพาะ ON; ตรวจ High/Low และ regression

- [x] AC-31 **P17:** HUD ย่อ/ขยายและ Controls ใช้ได้ทั้งจอกว้าง/แคบ; คะแนนจริงจาก Server ไม่เพิ่มเมื่อ Pause และไม่ขึ้นกับ Tick splitting; รอบดูแลดีได้คะแนนสูงกว่ากลุ่มขาดน้ำ; Damage 100% ตายถาวรและไม่ดูดน้ำ; ตายบางต้นยังเล่นได้ ตายครบ Game Over ครั้งเดียว; Reset/Scenario/Best แยก Lab ถูกต้อง; tests/typecheck/build และ Browser ผ่าน (160 tests; Browser 1440×900 / 390×844, Game Over → Timeline → ปลูกใหม่)

- [x] AC-30 **P16:** ฉากโรงเรือนสไตล์เกมปลูกผักตามภาพอ้างอิง มีผัก 6 ต้น ฝาขาว ถังใส ราก โครงโรงเรือน และอุปกรณ์ที่คลิกได้; ภาพโต/เหี่ยว/Curl/น้ำ/Actuator ยังอ่าน Server State เดิม; ไม่มีการแก้ sim-core, Server, Shared protocol หรือ PLC addresses; ตรวจ High/Low, เลือกต้น/อุปกรณ์, กล้อง, Roots/Cutaway, 2D และ regression tests (154/154 + typecheck + build; Browser fixtures 5/80 g และถังแห้ง 12 h; รอผู้ใช้ตรวจความพอใจด้านรูปลักษณ์)

### 8.4 P22 — Dose Actuators & pH Down

- [x] AC-38 🧪 **P22 / SPEC § 4.7:** โดส refill/nutrient/phDown ที่ 60x และ 3600x (และ Tick ต่างกัน) ให้ State เท่ากัน ±1e-9 และได้ผล +10% / EC +≈0.15 / pH −≈0.2 ตาม Config; กดซ้ำต่อคิวได้ ≤ 5 โดส; Manual OFF ยกเลิกโดส; Auto/Fail-safe/อุปกรณ์ล็อก → 409; Gateway อ่าน M106 แต่ไม่เขียน M; Mock Auto และผู้ช่วยฟาร์มทำ pH Down ตามเกณฑ์; Fail-safe ปิด M106; UI มีปุ่มโดส, LED presets และ M106 ใน 3D/แผง โดยค่าทั้งหมดมาจาก Server

### 8.5 P23 — Events & Challenge

- [x] AC-39 🧪 **P23 / SPEC § 4.8:** Seed + ด่านเดิมได้ตารางเหตุการณ์เดิม ต่าง Seed ได้ต่างกัน และอยู่ในช่วงวัน/จำนวน/ระยะห่างที่กำหนด; ผลต่อ Model ตาม Config (ห้อง +5 °C, รั่ว 1.5 L/h จนซ่อม, ไฟดับ OFF ทุกตัวและโดสหยุดนับ, RH −20 %, น้ำเติม pH 8.0); เตือนก่อน 6 ชม. และ Auto-pause เมื่อเตือน/เริ่ม/ค่าแดงครั้งแรก (ปิดได้, ไม่ทำงานใน Free Play); `repairLeak` ไม่มีรั่ว → 409; สูตรดูแล + การรับมือยังผ่าน L3/L4 ⭐⭐⭐; UI แสดงเหตุการณ์/ปุ่มซ่อม/แถบหยุดเกม จากข้อมูล Server

### 8.6 P24 — Simple Game UI

- [x] AC-40 **P24b / SPEC § 4.9:** ทุกโหมดใช้ Layout P19 (ไม่มีหน้าจอ 5 ส่วน/ลิ้นชัก); ปุ่ม 🗺️ เปิดการ์ดเลือกด่านจากข้อมูล Server และเลือกด่าน/Free Play ได้; โหมดด่านแสดงข้อความผู้ช่วยเหนือ Dock ตามลำดับความสำคัญ (Unit tests) และ Free Play ไม่แสดง; ผ่านด่านแล้วเด้งหน้าผ่านด่านครั้งเดียวต่อรอบและเปิดซ้ำได้จากการ์ด; ตรวจ Browser จอกว้างและมือถือ ไม่มีส่วนทับกันจนใช้งานไม่ได้ และไม่มี Console error

### 8.7 P25 — Plant Feedback

- [x] AC-41 🧪 **P25 / SPEC § 4.10:** กฎ Mood/สาเหตุ/กลางวันใน shared ตรงตารางทุกกรณี (Unit tests); `gainYesterdayG`/`biomassDayStartG`/`stageChangedAtS` อัปเดตตอนเที่ยงคืน/เปลี่ยนระยะและ Deterministic พร้อม Event `plant.stage`; ฉากแสดงป้าย Mood+สาเหตุ, แถบ Damage, "+g เมื่อวาน" และฉลองเปลี่ยนระยะตามเวลาจำลอง; สีใบต่างกันตาม Stress แต่ละชนิดและต้นตายล้ม; ตรวจ Browser ไม่มี Console error

### 8.8 P28–P30 — ปรับเงื่อนไขเกม

- [x] AC-42 **P28b / SPEC § 4.11:** แผงต้นผักเป็นแบบ P25 (ไม่มีแถบ Stamina); ต้น Damage ≥ 1 แสดงตายและไม่แสดงสาเหตุ/โตเมื่อวาน/ระยะ ทั้งแผงและป้ายในฉาก; Unit test `isPlantDead` + Browser ไม่มี Console error
- [x] AC-43 🧪 **P29 / SPEC § 4.12:** น้ำล้นขณะเล่นสะสม `overflowL`/`overflowKWh` และหักคะแนน 10/L สูงสุด 300 ไม่ต่ำกว่า 0; ไม่นับตอน ready/won/lost; ยังเก็บเกี่ยวชนะได้และดาวไม่เปลี่ยน; UI แสดงลิตร/kWh/คะแนนที่เสียจาก Snapshot; Unit tests + Browser ไม่มี Console error
- [x] AC-44 🧪 **P30 / SPEC § 4.13:** เปิด LED 80 % ต่อเนื่อง → `lightLoadH` > 18 แล้ว Light stress เพิ่ม (≤ 0.6) และโตช้ากว่าตาราง 16 ชม.; ตาราง 06–22 ไม่เกิด Photoperiod stress; ปิด/หรี่ไฟแล้ว `lightLoadH` และ Stress ลดลง; ไม่ทำให้ตายเมื่อเป็นสาเหตุเดียว; สูตรดูแลยังผ่าน L1–L4 ตามเดิม; UI แสดงชั่วโมงแสงสะสม/ข้อความผู้ช่วย; Unit tests + Browser ไม่มี Console error
- [x] AC-45 **P31 / SPEC § 4.14:** โหมดด่านแสดงการ์ดเป้าหมาย (เป้า/ต้นเล็กสุด/เริ่ม/เวลาที่เหลือ) และมาตรวัดหน้าปัดตามอุปกรณ์ของด่าน (L1 น้ำ/แสง/แสงสะสม, L2 +EC, L3 +อุณหภูมิ/ความชื้น, L4 +pH) สีตามช่วง; Free Play ไม่แสดง; ไม่ทับแถบหยุดเกม/Dock; Unit tests + Browser จอกว้างและมือถือ ไม่มี Console error

### 8.9 P32–P34 — เหตุผลการควบคุมอุปกรณ์

- [x] AC-46 🧪 **P32 / SPEC § 4.15:** Scenario tests ของอุปกรณ์ 7 ตัวยืนยันทุกแถวของตาราง (ปัญหา, ผลดี, ผลข้างเคียง) จาก Simulation; tests/typecheck/build ผ่าน
- [x] AC-47 🧪 **P33 / SPEC § 4.16:** (1) แห้งจัดแต่น้ำพอ → Dry air stress ลด Growth; (2) เปิดหมอกแล้ว VPD เข้าช่วง Stress ค่อยฟื้น; (3) เปิดหมอกค้างจนชื้นจัด → Humid air stress สะสม, ปิดแล้วฟื้น; (4) สภาพเหมาะสมไม่เกิด Stress ใหม่ และไม่มี Damage จากกลไกนี้; (5) สูตรดูแลยังผ่าน L1–L4 ⭐⭐⭐ และผลไม่ขึ้นกับ Speed/Tick; (6) น้ำล้นยังหักคะแนนแต่ชนะได้; ไม่หักซ้ำกับ Water/Nutrient; UI แสดง แห้ง/เหมาะสม/ชื้นจัด; Unit tests + Browser ไม่มี Console error
- [x] AC-48 **P34 / SPEC § 4.17:** การ์ดอุปกรณ์และแท็บ "อุปกรณ์ทำอะไร" แสดง ปัญหา/ผลดี/ระวัง ครบทุก Actuator จากแหล่งเดียว; คู่มือ/Briefing/ผู้ช่วย/GAME-GUIDE ตรงกับ Model P29–P33; ไม่เปลี่ยน Layout; Unit tests + Browser ไม่มี Console error
- [x] AC-49 🧪 **P35 / SPEC § 4.18:** `harvestProgress` = ต่ำสุดของต้นที่รอดเทียบเป้า (100 % ⇔ ทุกต้นถึงเป้า); `growthGPerH`/`growthEfficiency` ตรงกับสมการ Growth และไม่เปลี่ยนผลการโตเดิม; แถบ Growth + ป้ายอัตรา/คำ 4 ระดับ + พักกลางคืน; ป้ายลอยผูกชั่วโมงจำลอง; จอกว้าง/แคบไม่ทับส่วนอื่น; Unit tests + Browser ไม่มี Console error

### 8.10 P36–P37 — วางระบบด่านใหม่

- [x] AC-50 🧪 **P36 / SPEC § 4.19:** แดดตามเวลา (0 ก่อน 06:00/หลัง 19:00, สูงสุด 300 ตอน 13:00) รวมกับ LED ใน PPFD ต้น/Sensor/DLI; แดดเพิ่มความร้อนและพัดลมลดได้; ไฟดับเหลือแดด; สูตรเติม LED ให้ PPFD ~300 ผ่านด่าน 1–4 ⭐⭐⭐ และ Ladder Auto ปรับ LED ตาม D102; tests/typecheck/build ผ่าน
- [x] AC-87 🧪 **P65 / SPEC § 4.55:** การ์ดภารกิจและแผนที่ด่านเปิดคลิปตรงด่านครบ 4 ด่าน, หน้าเรื่องราวเปิด EP1, หน้า Home มีรายการ 5 ตอน; กดดูก่อนจึงโหลด YouTube; ปิดแล้วเสียงหยุดและกลับที่เดิม; เวลาจำลองหยุดระหว่างดูแล้วเดินต่อ; ใช้ได้ทั้ง Demo และโหมดห้องเรียน
- [x] AC-86 🧪 **P64 / SPEC § 4.54:** น้ำต่ำกว่า 21 % ทุกจุดที่แสดง EC ขึ้น "—" (กราฟเว้นช่วง, แถบเตือนไม่อ้างเลข EC); น้ำถึงหัววัดแล้วแสดงค่าตามเดิม; เกณฑ์ตรงกับปลายหัววัดในฉาก 3D
- [x] AC-85 **P63 / SPEC § 4.53:** หน้า Home เป็นหน้าตาเดิม มี Play, ด่าน, เรื่องราว (และตารางอันดับเมื่อ Login); ทุกปุ่มทำงาน; การ์ดภารกิจ/แผนที่ด่านไม่เปลี่ยนหน้าตา
- [x] AC-84 **P61 / SPEC § 4.52:** แผนที่แสดงครบ 4 ด่านพร้อมตำแหน่ง/ดาว/ล็อก; แตะดูด่านอื่นแล้วรอบที่เล่นอยู่ไม่หาย; วิธีเล่นอ้างเฉพาะหน้าปัดและอุปกรณ์ของด่านนั้น; เริ่ม/เล่นต่อ/เริ่มใหม่ทำงาน; ด่านล็อกเริ่มไม่ได้
- [x] AC-83 **P60 / SPEC § 4.51:** ทุกด่านมี Role Brief ไม่เกิน 3 ข้อ ตัวเลขตรงกับ Server; รับภารกิจแล้วเริ่มเล่น, ปิดแล้วเริ่มจากแถบบนได้, อ่านซ้ำจาก Dock ภารกิจได้; ไม่มีปุ่มหรือข้อความที่ชี้ไปคู่มือเหลืออยู่
- [x] AC-82 **P59 / SPEC § 4.50:** ครั้งแรกกดเริ่มเกม/ด่านแล้ว Prologue ขึ้นก่อนและไปต่อถูกที่; ครั้งถัดไปไม่ขึ้น; ข้าม/Esc/คีย์บอร์ดใช้ได้; ดูซ้ำจากปุ่มเรื่องราวแล้วกลับ Home; รอบที่เล่นค้างไม่ถูกขัดและเวลาหยุดระหว่างอ่าน
- [x] AC-81 **P58 / SPEC § 4.49:** หน้า Home ใหม่: เริ่มเกม/เล่นต่อ และเลือกด่านเข้าเกมได้; ยังไม่ Login กด "ด่าน" → Login/สมัครแล้วไปหน้าเลือกด่านต่อ; Guest, อันดับ, ออกจากระบบ, ลิงก์ครู, Server หลับ/ล่ม ทำงานเหมือนเดิม; ฟอนต์โหลดจากโปรเจกต์; HUD ในเกมไม่เปลี่ยน; ไม่มี Console error
- [x] AC-80 **P57 / SPEC § 4.48:** การ์ด Free Play กดไม่ได้ แสดง "เร็ว ๆ นี้"; ด่าน 1–4 เลือกได้ตามเดิม; ไม่มี Console error
- [x] AC-79 **P56 / SPEC § 4.47:** กด "เล่นโดยไม่ Login" เข้าเกมได้, แสดง "ผู้เยี่ยมชม · ไม่บันทึก", จบรอบไม่มีคำขอไป Server และ `score list` ไม่มีรอบนั้น; Login ระหว่างรอบ Guest แล้วรอบนั้นไม่ถูกส่ง; ไม่มี Console error
- [x] AC-78 **P55 / SPEC § 4.46:** ปุ่ม 🏠 หน้าแรกในหน้าเกมกลับ Home ได้; Login อยู่เห็น 👤 ID ในหน้าเกม; กำลังเล่นอยู่เวลาหยุดให้; กด Play กลับมารอบเดิม ไม่ Reset; ไม่มี Console error
- [x] AC-77 **W8b / SPEC § 4.45:** หน้า Home มีลิงก์ "สำหรับครู" เมื่อระบบบัญชีเปิด (ระบบบัญชีปิดไม่แสดง) → เปิดหน้าครูในแท็บใหม่
- [x] AC-76 **W8 / SPEC § 4.45:** `?admin` เข้าด้วย Key ถูก, Key ผิดเข้าไม่ได้, ปิดแท็บต้องใส่ใหม่; ทำได้ครบ: สร้าง/ปิด/เปิดรหัส, ดู/รีเซ็ต/ลบผู้เล่น, ดูคะแนน+เหตุผล, โหลด CSV, ดูขนาด/ลบข้อมูลรายรหัส; ใช้ข้ามโดเมน (Pages → Server) ได้รวม PATCH/DELETE; ไม่มี Console error
- [x] AC-75b **W7b / SPEC § 4.44:** ครบวงจรบนเน็ตจริง: ครูสร้างรหัส → นักเรียนสมัครบน Pages → เล่น → คะแนนขึ้นตารางอันดับ → ครูโหลด CSV
- [x] AC-75a **W7a / SPEC § 4.44:** Server โหมด Cloud (LAB_COUNT=0, PORT, CORS_ORIGINS) ทำงาน — โดเมนที่อนุญาตได้ Header CORS, โดเมนอื่นไม่ได้; Demo build ที่ชี้ API ข้ามโดเมนสมัคร/Login/ส่ง Log ได้; render.yaml + workflow + DEPLOY.md ครบ; สแกนไม่พบความลับใน repo
- [x] AC-74 **W6 / SPEC § 4.43:** ตารางอันดับรายด่านมีเฉพาะรอบชนะที่นับ คนละแถวดีที่สุด เรียงถูก ไม่มีรหัสเชิญในข้อมูล; "กลุ่มของฉัน" เห็นเฉพาะคนรหัสเดียวกัน; แถวของตัวเองต่อท้ายเมื่อนอก 50; คะแนนของฉันเหมือนเดิมเมื่อ Login เครื่องอื่น; ไม่ Login เรียกไม่ได้; Browser: Home → ตารางอันดับ, การ์ดด่านแสดงดีที่สุดของฉัน, ไม่มี Console error
- [x] AC-73 **W5 / SPEC § 4.42:** รอบปกติบันทึกและนับอันดับ; คะแนนเกินเพดาน, ดาว/ผลไม่ตรง, น้ำหนักไม่ถึงเป้า, เวลาเกินด่าน, เร็วเกิน 1440x, Log ไม่ครบ, Free Play/รอบทดสอบ ถูกเก็บเป็นไม่นับอันดับพร้อมเหตุผล; ส่งซ้ำ 409; ครูเห็นด้วย `score list`; เล่นจริงใน Browser แล้วคะแนนขึ้น Server
- [x] AC-72 **W4 / SPEC § 4.41:** Login แล้วเล่น 1 รอบจนจบ → Server มี Log รอบนั้น; CSV มีทุกการปรับอุปกรณ์ตามลำดับเวลาพร้อมค่า, จบรอบมีคะแนน; ออกกลางคันมีแถว "ออกกลางคัน"; ไม่ Login/ระบบบัญชีปิดไม่ส่ง; Token ผิดถูกปฏิเสธ; ส่งซ้ำไม่บันทึกซ้ำ; CSV มี BOM และกรองตามรหัสเชิญ/ผู้เล่น/ด่านได้
- [x] AC-71 **W3 / SPEC § 4.40:** CLI สร้างรหัส (สุ่ม/กำหนดเอง), ดูรายการ/จำนวนที่ใช้, ปิด-เปิดรหัส, ดู/รีเซ็ต Password/ลบผู้เล่น, ลบข้อมูลรายรหัสเชิญ (ไม่มี `--yes` ไม่ลบ), ดูขนาดฐานข้อมูล ครบ; ไม่มี/ผิด Admin key เรียก Admin API ไม่ได้; Server ไม่ตั้ง ADMIN_KEY = Admin API ปิด
- [x] AC-70 **W2 / SPEC § 4.39:** รหัส max 3 สมัครได้ 3 คนที่ 4 ถูกปฏิเสธ; ยิงพร้อมกัน 10 คำขอสำเร็จ 3 พอดี; ID ซ้ำ/รหัสผิด/รหัสปิด/รูปแบบผิดถูกปฏิเสธ; Login ถูก/ผิด, Token ปลอม/หมดอายุ/หลังเปลี่ยน Password ใช้ไม่ได้; ลองผิดเกินกำหนดได้ 429; ไม่มี `DATABASE_URL` ระบบบัญชีปิด; Browser: ไม่ Login กด Play ไม่ได้ → สมัคร/Login แล้วเข้าเกม, ออกจากระบบได้, ไม่มี Console error
- [x] AC-69 **W1 / SPEC § 4.38:** Migration สร้าง 4 ตารางและรันซ้ำได้; CRUD รหัสเชิญ/ผู้เล่น/คะแนน/Log ผ่านบน PGlite; รหัส max 2 สมัครได้ 2 คนที่ 3 ได้ `invite_full`; ID ซ้ำไม่เสียสิทธิ์รหัส; รอบซ้ำถูกปฏิเสธ; ลบผู้เล่นแล้วคะแนน/Log หายตาม; ข้อมูลอยู่ครบหลังปิด-เปิดฐานข้อมูลแบบโฟลเดอร์
- [x] AC-68 **P54 / SPEC § 4.37:** หน้า Home ไม่มีกล้องหมุน (ฉากนิ่ง แสงกลางวัน โรงเรือนเยื้องขวา), Mascot โบกมือเด้งเบา ๆ ข้างปุ่ม, reduced-motion นิ่ง, จอแคบซ่อน Mascot; tests + Browser ไม่มี Console error
- [x] AC-67 **P53 / SPEC § 4.36:** หน้า Home กล้องหมุนรอบโรงเรือนช้า ๆ (โรงเรือนยังอยู่ฝั่งขวา ไม่ทับเมนู), แสงกลางวันสว่าง, reduced-motion ไม่หมุน, Play แล้วกล้องหยุด/มุมปกติ; tests + Browser ไม่มี Console error
- [x] AC-66 **P52 / SPEC § 4.35:** เปิดเว็บเห็นหน้า Home (ชื่อเกม/คำโปรย/ปุ่ม Play + คู่มือการปลูก) บนฉาก 3D เต็มจอ ไม่มี HUD โรงเรือนเยื้องขวา; Play แล้วเข้า HUD ปกติ; คู่มือเปิด Modal ปิดแล้วกลับ Home; Hover มีผล; tests + Browser ไม่มี Console error
- [x] AC-65 **P51 / SPEC § 4.34:** Repo public บน GitHub มี history ครบ; Workflow Pages ผ่าน; ลิงก์ Pages เปิดเกมเล่นได้ (เลือกด่าน, เวลาเดิน) ไม่มี Console error; Artifact เดิมถูกลบ
- [x] AC-64 **P50 / SPEC § 4.33:** `npm run build:demo` ได้เว็บที่เล่นได้ครบโดยไม่มี Server (เลือก 4 ด่าน, สั่งอุปกรณ์, เวลาเดิน, เหตุการณ์/Mascot, กราฟ/Event log); โหมดปกติไม่เปลี่ยน; tests/typecheck/build ผ่าน; เปิดจาก dist-demo ใน Browser ไม่มี Console error
- [x] AC-63 **P49 / SPEC § 4.32:** พัดลม 100 % ทำให้ RH ลดลงทุกสถานการณ์ (≥ 6 จุด); ยังคุมได้ทุกสถานการณ์ (เทสต์ตาราง); คู่มือ/คำอธิบายอุปกรณ์บอกว่าพัดลมทำให้แห้ง; สูตรดูแลผ่านทุกด่าน ⭐⭐⭐ และด่าน 3 ไม่ใช้พัดลม/หมอกแพ้; tests + Browser ไม่มี Console error
- [x] AC-62 **P48 / SPEC § 4.31:** สวิตช์ปุ๋ย A+B เดียว; พัดลม D201 0–100 % (Slider, M100 เลิกใช้, Fail-safe 0, Clamp) ทุกชั้น; Model พัดลม/หมอกคุมได้ทุกสถานการณ์ (เทสต์ตาราง); Mascot ปิด Power Meter ไฟดับ 1–2 ชม. ด่าน 2/3/4 = 2/4/8 ครั้ง; สูตรดูแลผ่านทุกด่าน ⭐⭐⭐; DEVICE-MAP ตรงกับโค้ด; tests + Browser ไม่มี Console error
- [x] AC-61 **P47 / SPEC § 4.30:** `npm run dev` ปลดล็อกทุกด่านตั้งแต่เริ่มและหลังรีสตาร์ท; `UNLOCK_ALL_LEVELS=false` หรือโหมด start ล็อกตามเดิม; หน้าเลือกด่านมีป้ายโหมดผู้พัฒนา; tests + Browser ไม่มี Console error
- [x] AC-60 **P46 / SPEC § 4.29:** ด่าน 3 คุม Refill/LED/ปุ๋ย/Fan/Humidifier pH Down ปิด, pH ไม่มีผล; ตารางรายวัน (รั่ววันละ 1, ร้อน 2 ครั้ง, แห้ง 2 ครั้ง) ไม่ทับกัน ไม่เตือน; Mascot ถือ 🔥/🌵 ตามชนิด; แถบเตือนอุณหภูมิ/อากาศไม่หยุดเกม; 5 วัน เป้าจากผลวัด สูตรดูแลผ่าน ⭐⭐⭐ ไม่ใช้พัดลม/หมอกแพ้; tests + Browser ไม่มี Console error
- [x] AC-59 **P45 / SPEC § 4.28:** กลางคืนผักสุขภาพดีที่มืดแสดง 😴, โดนแสง ≥ 10 แสดง 🥵, ต้น 😟/😵/💀 คงเดิม, กลางวันเหมือนเดิม; ผู้ช่วยเตือนปิดไฟกลางคืน; tests + Browser ไม่มี Console error
- [x] AC-58 **P44 / SPEC § 4.27:** ด่าน 2 คุม Refill/LED/ปุ๋ย อื่นปิด; pH ไม่มีผลต่อผัก EC มีผล; เริ่ม EC 0.6; 720x ปั๊ม/โดสปรับ; Mascot รั่ววันละ 2 ครั้ง; ไม่หยุดเกมอัตโนมัติ แถบเตือนน้ำ/EC; 5 วัน เป้าจากผลวัด สูตรดูแลผ่าน ⭐⭐⭐ ไม่ใส่ปุ๋ยแพ้; tests + Browser ไม่มี Console error
- [x] AC-57 **P43 / SPEC § 4.26:** การ์ดอุปกรณ์ไม่ทับ HUD; น้ำ < 65 % ขึ้นแถบแจ้งเตือนโดยเกมไม่หยุดและหายเมื่อ ≥ 65 %; LED เป็น Slider 0–100 %; ด่าน 1 รั่ว 3 L/h วันแรก 2 ครั้ง วันละ 4 ครั้ง; ด่าน 1 = 5 วัน เป้า 8.8 g สูตรดูแลผ่าน ⭐⭐⭐; tests + Browser ไม่มี Console error
- [x] AC-56 **P42 / SPEC § 4.25:** ด่าน 1 ถังรั่วไม่หยุดเกม; น้ำ < 65 % หยุดเกมพร้อมข้อความ และหยุดได้ใหม่หลังน้ำกลับ ≥ 65 %; ปุ่ม Speed ด่าน 1 = 1x/720x/1440x ด่านอื่น 1x/144x/1440x; Refill ด่าน 1 0.4 L/min โดส 600 s, Mascot 2,400 s; tests + Browser ไม่มี Console error
- [x] AC-55 **P41 / SPEC § 4.24:** ด่าน 1 ถังรั่วไม่มีคำเตือนล่วงหน้า วันแรก 1 ครั้ง 3 ชม. วันที่สอง 3 ครั้ง 2–3 ชม. ไม่ทับกัน หยุดเอง; Snapshot `mascot.progress` ตามเวลาจำลองช่วง startS ± 600 s; Event `challenge.start` + Auto-pause หลัง Mascot ออก; ด่านอื่นยังเตือน; Browser เห็น Mascot วิ่งเข้า-เตะ-ออก และน้ำหยด ไม่มี Console error
- [x] AC-54 **P40 / SPEC § 4.23:** แถบ Speed แสดง 1x / 144x / 1440x (ทดสอบ) เท่านั้น และสั่งได้จริง; Server รับ 144 และค่าเดิม; คู่มือ Speed ตรงกับปุ่มใหม่; tests + Browser ไม่มี Console error
- [x] AC-53 🧪 **P39 / SPEC § 4.22:** ด่าน 1 เวลา 3 วัน เป้าต่ำลงตามผลวัด (สูตรดูแลผ่าน ⭐⭐⭐ เหลือเวลา ≥ 15 %, ไม่เปิด LED ไม่ทัน); ทุกด่านเมื่อผักที่รอดถึงเป้าครบ → won ทันทีใน Step นั้นพร้อมโบนัส/ดาว และ Event game.won; tests + Browser ไม่มี Console error
- [x] AC-52 🧪 **P38 / SPEC § 4.21:** ด่าน 1 อุณหภูมิ/ความชื้น/EC/pH ไม่มีผลต่อการโตและ Stress ของผัก (ห้องร้อน/เย็น, EC/pH ต่างกัน → ผักเท่ากัน) ขณะที่น้ำและแสงยังมีผล; ด่าน 2–4 ผลเดิม; ผู้ช่วย/สาเหตุบนผักไม่พูดถึงปัจจัยที่ไม่นับ; สูตรดูแลผ่านทุกด่าน ⭐⭐⭐; tests + Browser ไม่มี Console error
- [x] AC-51 🧪 **P37 / SPEC § 4.20:** ด่าน 1 คุมได้แค่ Refill + LED; Fan/Humidifier/ปุ๋ย/pH Down OFF ตลอด (ไม่มีโดสผู้ช่วย) Air Pump ON; เริ่มน้ำ 0 % เติมถึงช่วงดีได้ EC ในช่วง; น้ำรั่ว 2–3 ครั้งหยุดเองไม่มีปุ่มซ่อม (`repairLeak` = 409); สูตรดูแลผ่าน ⭐⭐⭐ เหลือเวลา ≥ 15 %; Briefing/คู่มือ/การ์ดเหตุการณ์ตรงกติกา; tests + Browser ไม่มี Console error

## 9. Assumptions

- Sensor ที่ใช้คือ Virtual ทั้งหมด หาก Phase 2 ใช้ BH1750 (Lux) ต้องปรับเทียบเป็น PPFD ก่อน
- ไม่มี Leaf Temperature Sensor ดังนั้น VPD เป็นค่าประมาณจากอากาศ
- ไม่มี DO Sensor ดังนั้น Root Oxygen เป็น **Estimated Oxygen Status** (M2)
- FX5U เปิด SLMP (3E Binary) บน Built-in Ethernet และพอร์ตจะกำหนดตอน M3 ต้องทดสอบกับเครื่องจริงก่อนใช้ในห้องเรียน
- Indoor Growing ไม่มีแสงแดด แสงทั้งหมดมาจาก LED และ "Day/Night" ใน UI คือภาพบรรยากาศตามเวลาจำลอง ส่วน LED ยังคุมโดย PLC

## 10. Glossary

| Term | ความหมาย |
|---|---|
| DWC | Deep Water Culture ปลูกโดยให้รากแช่ในสารละลายที่เติมอากาศ |
| PPFD | Photosynthetic Photon Flux Density (µmol/m²/s) ความเข้มแสงที่พืชใช้ได้ |
| DLI | Daily Light Integral (mol/m²/day) ผลรวมแสงต่อวัน = Σ PPFD·dt / 10⁶ |
| VPD | Vapor Pressure Deficit (kPa) แรงดึงไอน้ำของอากาศ ยิ่งสูงพืชยิ่งคายน้ำมาก |
| EC | Electrical Conductivity (mS/cm) บ่งบอกความเข้มข้นรวมของธาตุอาหาร ไม่บอกชนิดธาตุ |
| SLMP | Seamless Message Protocol ของ Mitsubishi (MC Protocol) ใช้ 3E Frame |
| Fail-safe | สถานะปลอดภัยเมื่อสื่อสารหลุด |
| Fixed Time-Step | เดิน Simulation ทีละ dt คงที่ ไม่ขึ้นกับความเร็วเครื่อง |

### 8.3 P19 — Workspace Layout & Utility Equipment

- Desktop (≥1100 px): แผง Sensors/Plant ซ้าย, Actuators ขวา, Trends ขวาล่าง เปิดพร้อมกันโดยยังหมุน/คลิกฉากกลางได้; Dock เปิด/ปิดแต่ละแผง, X ปิด, Expand เปิด Dialog อ่านรายละเอียด; Scenario/Timeline/Score เปิด Dialog ตามเดิม
- จอแคบใช้ Dialog ทีละแผงและคืน Focus เมื่อปิด; คง Controls, คะแนน/Game Over และ Server data เดิม
- Humidifier มีละอองขอบนุ่มคล้ายควันตาม M101; ปิดแล้วหยุดปล่อย/จางหาย, Low ลดจำนวนละออง; เมื่อ Pause รูปลักษณ์ละอองหยุดเดินตามเวลาจำลอง
- Water Refill Pump (M102), Flow Sensor (D107), Air Pump (M105), Power Meter (D108) ปรับรูปลักษณ์และตำแหน่งให้เห็นชัด มีท่อ/สายเชื่อมและคลิกได้; Meter แสดง W จริงจาก Snapshot ไม่สร้าง kWh หรือปริมาณน้ำสำรองจำลองเพิ่ม
- [x] AC-35 **P21:** ดูแลตามสูตรใน GAME-GUIDE ผ่าน L1–L4 ทันเวลาและได้ ⭐⭐⭐; ไม่ทำอะไรเลยแพ้; ครบเวลาไม่ถึงเป้า → timeout; ผู้ช่วยคุมเฉพาะอุปกรณ์ที่ล็อกและปฏิเสธการกดอุปกรณ์ที่ล็อก; ปลดล็อกด่าน/ดาว/งบไฟถูกต้อง, testRun ไม่ปลดล็อก; tests/typecheck ผ่าน

- [x] AC-34 **P20:** รอบใหม่อยู่ `ready` เวลาไม่เดินจน `startGame`; `harvest` ถูกปฏิเสธก่อนพร้อม และเมื่อต้นที่รอดทุกต้นถึง 100 g → `won` พร้อม Bonus/yield และเวลาหยุด; ใช้ Auto ระหว่างเล่น → `testRun` ไม่นับ Best; Speed 1440x/3600x ใช้ได้; tests/typecheck ผ่าน

- [x] AC-33: Desktop เปิด/ปิด/ขยาย 4 แผงได้พร้อมกันและยังเลือกต้น/อุปกรณ์ได้; Mobile ไม่มีแผงทับฉากจนใช้ไม่ได้; Humidifier ON/OFF/Pause/Low ถูกต้อง; Utility devices คลิกข้อมูลตรง PLC และ Meter W ตรง Server; tests/typecheck/build และ Browser ผ่าน
### P26 — Green Oak Visual Refinement
- พุ่ม Rosette เตี้ย ใบนอกกว้าง ใบในเล็กตั้งขึ้น ขอบหยักมน มีเส้นใบและวัสดุปลูกสีสงบ; จำนวนใบ/ขนาด/Stress ใช้ State เดิม
- หน้าเริ่มต้นแสดงคะแนน สรุปสภาพแวดล้อม และควบคุม; Sensors/Plant/Trends เปิดจาก Dock และขยายได้ตามเดิม ลดข้อมูลบังฉาก
- AC-36: ตรวจภาพระยะใกล้/ภาพรวม High/Low, เลือกต้นและเปิดแผงได้; tests/typecheck/build ผ่าน
- [x] AC-36 ตรวจ Browser High/Low/เลือกต้น/Dock Sensors และ tests 186/186 + typecheck/build ผ่าน; ความใกล้เคียงภาพอ้างอิงรอผู้ใช้ตรวจรับ

### P27 — Flow Sensor Visual
- AC-37: ตัวเรือนดำและ Union สองข้างตามภาพผู้ใช้ ท่อเข้าซ้ายออกขวา ไม่ใช้หน้าปัดสีเงิน; คลิกแสดง Flow/D107 เดิม; ไม่มีการเปลี่ยนค่าหรือสมการ
- [x] AC-37: build/typecheck/tests ผ่าน; คลิกโมเดลแสดง Flow Sensor / D107 และค่า L/min ได้
