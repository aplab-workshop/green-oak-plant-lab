import { describe, expect, it } from 'vitest';
import { LEVELS } from '@gol/sim-core';
import type { LabSnapshot } from '@gol/shared';
import { ROLE_BRIEF } from '../src/game/briefText';
import { watchDials } from '../src/game/watchModel';

describe('Role Brief (P60 / SPEC § 4.51)', () => {
  it('ทุกด่านมีตำแหน่งไม่ซ้ำ เรื่องราว และสิ่งที่ต้องทำไม่เกิน 3 ข้อ', () => {
    const briefs = LEVELS.map((l) => ROLE_BRIEF[l.id]);
    expect(new Set(briefs.map((b) => b.rank)).size).toBe(LEVELS.length);
    for (const b of briefs) {
      expect(b.story.length).toBeGreaterThan(0);
      expect(b.todo.length).toBeGreaterThan(0);
      expect(b.todo.length).toBeLessThanOrEqual(3);
    }
  });

  it('ข้อความสั้นและไม่มีตัวเลข (ตัวเลขมาจาก Server)', () => {
    for (const b of Object.values(ROLE_BRIEF)) {
      for (const t of [b.story, ...b.todo.map(([, text]) => text)]) {
        expect(t.length).toBeLessThanOrEqual(65);
        expect(t).not.toMatch(/\d/);
      }
    }
  });

  it('พูดถึงเฉพาะอุปกรณ์ที่ด่านนั้นคุมได้', () => {
    const words = { fan: 'พัดลม', humidifier: 'หมอก', airPump: 'ปั๊มลม', phDown: 'pH Down', nutrient: 'ใส่ปุ๋ย' } as const;
    for (const l of LEVELS) {
      const text = ROLE_BRIEF[l.id].todo.map(([, t]) => t).join(' ');
      for (const [device, word] of Object.entries(words)) {
        if (!l.playerDevices.includes(device as keyof typeof words)) expect(text).not.toContain(word);
      }
    }
  });
});

describe('แผนที่ด่าน (P61 / SPEC § 4.52)', () => {
  it('ทุกด่านมีคำพูดของ AP และวิธีเล่น 3 คู่ สั้นและไม่มีตัวเลข', () => {
    for (const b of Object.values(ROLE_BRIEF)) {
      expect(b.play).toHaveLength(3);
      expect(b.speech.length).toBeLessThanOrEqual(110);
      for (const t of [b.speech, ...b.play.flatMap((p) => [p.see, p.act])]) expect(t).not.toMatch(/\d/);
      for (const p of b.play) {
        expect(p.see.length).toBeLessThanOrEqual(35);
        expect(p.act.length).toBeLessThanOrEqual(55);
      }
    }
  });

  it('วิธีเล่นอ้างเฉพาะหน้าปัดและอุปกรณ์ที่มีจริงในด่าน', () => {
    for (const l of LEVELS) {
      const s = { level: l, plants: [], game: { deadPlantIds: [] }, commands: { ledPct: 0 },
        sim: { minuteOfDay: 600, sunPpfd: 0 },
        sensors: { waterLevelPct: 80, ppfd: 0, ecMsCm: 1.2, airTempC: 23, vpdKPa: 0.9, rhPct: 65, ph: 6 } } as unknown as LabSnapshot;
      const dials = watchDials(s).map((d) => d.key);
      for (const p of ROLE_BRIEF[l.id].play) {
        if (p.dial) expect(dials).toContain(p.dial);
        if (p.device) expect(l.playerDevices).toContain(p.device);
      }
    }
  });
});
