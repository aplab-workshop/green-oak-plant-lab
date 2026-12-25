/** บทนำของเกม (P59 / SPEC § 4.50) — ข้อความและการจำว่าเคยดูแล้ว */

export interface PrologueLine {
  /** ไฟล์ใน public/mascot */
  pose: string;
  text: string;
}

export const PROLOGUE: readonly PrologueLine[] = [
  { pose: 'wave.png', text: 'ยินดีต้อนรับสู่เรือนกระจก Green Oak! ฉันชื่อ AP หุ่นยนต์ประจำที่นี่' },
  { pose: 'point.webp', text: 'ผู้ดูแลคนเก่าเพิ่งเกษียณไป ตั้งแต่วันนี้เธอคือผู้ดูแลฝึกหัด ผักทุกต้นอยู่ในมือเธอแล้ว' },
  { pose: 'thumb.webp', text: 'น้ำ แสง อากาศ เธอเป็นคนสั่ง ดูแลดีผักก็โต ปล่อยไว้นานผักก็ตาย' },
  { pose: 'dash.webp', text: 'แต่ฟาร์มจริงไม่เคยราบรื่น ฉันเลยจะแอบมาป่วนเป็นระยะ ดูสิว่าเธอจะรับมือไหวไหม!' },
];

const KEY = 'gol.prologue.v1';
/** สำรองเมื่อ Browser ปิด Storage — จำได้จนปิดหน้าเว็บ */
let seenThisVisit = false;

export function prologueSeen(): boolean {
  try {
    return seenThisVisit || globalThis.localStorage?.getItem(KEY) === '1';
  } catch {
    return seenThisVisit;
  }
}

export function markPrologueSeen(): void {
  seenThisVisit = true;
  try {
    globalThis.localStorage?.setItem(KEY, '1');
  } catch {
    // ใช้ seenThisVisit แทน
  }
}

/** ขึ้นเองเฉพาะครั้งแรก และไม่ขัดรอบที่เล่นค้างอยู่ */
export const shouldPlayPrologue = (seen: boolean, resuming: boolean): boolean => !seen && !resuming;
