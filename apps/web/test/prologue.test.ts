import { existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { beforeEach, describe, expect, it, vi } from 'vitest';

const fresh = async () => {
  vi.resetModules();
  return import('../src/app/prologue');
};

describe('Prologue (P59 / SPEC § 4.50)', () => {
  beforeEach(() => vi.unstubAllGlobals());

  it('ขึ้นเองเฉพาะครั้งแรก และไม่ขัดรอบที่เล่นค้าง', async () => {
    const { shouldPlayPrologue } = await fresh();
    expect(shouldPlayPrologue(false, false)).toBe(true);
    expect(shouldPlayPrologue(true, false)).toBe(false);
    expect(shouldPlayPrologue(false, true)).toBe(false);
  });

  it('จำข้ามการเปิดเว็บใหม่ผ่าน localStorage', async () => {
    const data = new Map<string, string>();
    vi.stubGlobal('localStorage', { getItem: (k: string) => data.get(k) ?? null, setItem: (k: string, v: string) => data.set(k, v) });
    const a = await fresh();
    expect(a.prologueSeen()).toBe(false);
    a.markPrologueSeen();
    expect((await fresh()).prologueSeen()).toBe(true);
  });

  it('Browser ปิด Storage → ยังจำได้ในการเปิดครั้งนี้ ไม่ Error', async () => {
    const blocked = () => { throw new Error('blocked'); };
    vi.stubGlobal('localStorage', { getItem: blocked, setItem: blocked });
    const p = await fresh();
    expect(p.prologueSeen()).toBe(false);
    p.markPrologueSeen();
    expect(p.prologueSeen()).toBe(true);
  });

  it('ข้อความสั้น และภาพทุกท่ามีไฟล์จริง', async () => {
    const { PROLOGUE } = await fresh();
    expect(PROLOGUE.length).toBeLessThanOrEqual(4);
    for (const l of PROLOGUE) {
      expect(l.text.length).toBeLessThanOrEqual(110);
      expect(existsSync(fileURLToPath(new URL(`../public/mascot/${l.pose}`, import.meta.url)))).toBe(true);
    }
  });
});
