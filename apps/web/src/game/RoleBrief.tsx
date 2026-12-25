import { useEffect, useRef } from 'react';
import { CirclePlay, X } from 'lucide-react';
import type { LevelId, LevelInfo } from '@gol/shared';
import { useLabStore } from '../store/labStore';
import { DEVICE_ICON, DEVICE_NAME } from './deviceLabels';
import { ROLE_BRIEF } from './briefText';
import { VideoButton } from './VideoButton';
import { LEVEL_VIDEO } from './videos';

/** เป้า/เวลา/อุปกรณ์ จาก Server — ใช้ร่วมกับแผนที่ด่าน (P61) */
export function LevelGoals({ level }: { level: LevelInfo }) {
  return <dl className="brief-goals">
    <div><dt>ให้ผักทุกต้นหนักถึง</dt><dd>{level.targetG} g</dd></div>
    <div><dt>ภายใน</dt><dd>{level.timeLimitDays} วัน</dd></div>
    <div><dt>อุปกรณ์ที่เธอคุม</dt><dd className="brief-devices">
      {level.playerDevices.map((d) => <span key={d} role="img" aria-label={DEVICE_NAME[d]} title={DEVICE_NAME[d]}>{DEVICE_ICON[d]}</span>)}
    </dd></div>
  </dl>;
}

export function StarRule({ level }: { level: LevelInfo }) {
  return <p className="brief-stars">⭐⭐⭐ ไม่มีผักตาย สุขภาพเฉลี่ย 85% ขึ้นไป ใช้ไฟไม่เกิน {level.energyBudgetKWh} kWh</p>;
}

/** เนื้อหาการ์ดภารกิจของด่านปัจจุบัน (P60 / SPEC § 4.51) */
export function RoleBrief() {
  const level = useLabStore((s) => s.snapshot?.level);
  if (!level) return <div className="brief">
    <span className="brief-rank">ทดลองอิสระ</span>
    <h2 className="brief-title">Free Play</h2>
    <p className="brief-story">ไม่มีเวลาจำกัด ลองคุมอุปกรณ์หรือเขียน Ladder ได้เต็มที่</p>
  </div>;
  const text = ROLE_BRIEF[level.id];
  return <div className="brief">
    <span className="brief-rank">{text.rank}</span>
    <h2 className="brief-title">ด่าน {level.id.slice(1)}: {level.title}</h2>
    <p className="brief-story">{text.story}</p>
    <LevelGoals level={level} />
    <ul className="brief-todo">{text.todo.map(([icon, t]) => <li key={t}><span aria-hidden>{icon}</span> {t}</li>)}</ul>
    <StarRule level={level} />
  </div>;
}

/** คลิปวิธีเล่นของด่าน — ใช้ร่วมกับแผนที่ด่าน (P65 / SPEC § 4.55) */
export function LevelVideoButton({ id }: { id: LevelId | undefined }) {
  const video = id && LEVEL_VIDEO[id];
  return video ? <VideoButton video={video} className="game-btn game-btn-alt"><CirclePlay size={22} aria-hidden /> ดูวิธีเล่น</VideoButton> : null;
}

/** การ์ดที่เด้งก่อนเริ่มรอบ — ปิดโดยไม่เริ่มได้ (เริ่มทีหลังจากแถบบน) */
export function RoleBriefDialog({ onAccept, onClose }: { onAccept: () => void; onClose: () => void }) {
  const ref = useRef<HTMLDialogElement>(null);
  const levelId = useLabStore((s) => s.snapshot?.level?.id);
  useEffect(() => {
    const dialog = ref.current!;
    dialog.showModal();
    return () => dialog.close();
  }, []);
  return <dialog ref={ref} className="brief-dialog" aria-label="ภารกิจ" onCancel={onClose}
    onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}>
    <div className="brief-shell">
      <button type="button" className="brief-close" aria-label="ปิด" onClick={onClose}><X size={20} /></button>
      <RoleBrief />
      <div className="brief-actions">
        <LevelVideoButton id={levelId} />
        <button type="button" autoFocus className="game-btn brief-accept" onClick={onAccept}>รับภารกิจ</button>
      </div>
    </div>
    <img className="brief-mascot" src={`${import.meta.env.BASE_URL}mascot/point.webp`} alt="" draggable={false} />
  </dialog>;
}
