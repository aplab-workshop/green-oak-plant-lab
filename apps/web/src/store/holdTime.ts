import { sendCommand } from './api';
import { useLabStore } from './labStore';

/**
 * หยุดเวลาจำลองระหว่างอ่านแผนที่ด่าน/ดูวิดีโอ (SPEC § 4.52, § 4.55) — เรียกจาก Event handler ไม่ใช่ Effect
 * คืนฟังก์ชันปล่อย: เดินต่อเฉพาะรอบเดิมที่เราเป็นคนหยุด ถ้าผู้เล่นหยุดไว้เองจะไม่แตะ
 */
export function holdTime(): () => void {
  const held = useLabStore.getState().snapshot;
  if (held?.game.status !== 'playing' || held.paused) return () => {};
  const done = sendCommand({ type: 'pause' });
  return () => void done.then((ok) => {
    const now = useLabStore.getState().snapshot;
    if (ok && now?.paused && now.game.status === 'playing' && now.labId === held.labId && now.runId === held.runId) {
      void sendCommand({ type: 'resume' });
    }
  });
}
