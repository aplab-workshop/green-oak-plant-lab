import type { AuthStatus } from '../store/authStore';

/** สิ่งที่กดได้จากหน้า Home ซึ่งต้องผ่านระบบบัญชีก่อน (SPEC § 4.49) */
export type HomeTarget = 'play' | 'levels';

/** go = ทำได้เลย, login = เปิดหน้าต่าง Login ก่อน, wait = กดไม่ได้ (กำลังเชื่อมต่อ/ผิดพลาด) */
export function homeGate(status: AuthStatus): 'go' | 'login' | 'wait' {
  if (status === 'signedOut') return 'login';
  return status === 'checking' || status === 'error' ? 'wait' : 'go';
}

/** คำทักของ Mascot */
export const homeGreeting = (resuming: boolean): string =>
  resuming ? 'กลับมาแล้ว! ไปดูผักกันต่อ' : 'มาแล้วเหรอ ผักรออยู่เลย!';
