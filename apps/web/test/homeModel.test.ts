import { describe, expect, it } from 'vitest';
import { homeGate, homeGreeting } from '../src/app/homeModel';

describe('หน้า Home (P58 / SPEC § 4.49)', () => {
  it('ระบบบัญชีปิด, Login แล้ว หรือ Guest → เข้าเกม/เลือกด่านได้เลย', () => {
    expect((['off', 'signedIn', 'guest'] as const).map(homeGate)).toEqual(['go', 'go', 'go']);
  });

  it('ยังไม่ Login → ต้องผ่านหน้าต่าง Login ก่อน', () => {
    expect(homeGate('signedOut')).toBe('login');
  });

  it('กำลังเชื่อมต่อหรือผิดพลาด → กดไม่ได้', () => {
    expect((['checking', 'error'] as const).map(homeGate)).toEqual(['wait', 'wait']);
  });

  it('คำทักต่างกันเมื่อมีรอบค้างอยู่', () => {
    expect(homeGreeting(true)).not.toBe(homeGreeting(false));
  });
});
