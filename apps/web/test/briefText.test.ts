import { describe, expect, it } from 'vitest';
import { LEVELS } from '@gol/sim-core';
import { ROLE_BRIEF } from '../src/game/briefText';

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
