import { useEffect, useState } from 'react';
import type { LevelId } from '@gol/shared';
import { useLabStore } from '../store/labStore';
import { useAuthStore } from '../store/authStore';
import { refreshMyScores, useScoreStore } from '../store/scoreStore';
import { sendCommand } from '../store/api';
import { DEMO } from '../demo/mode';
import { ROLE_BRIEF } from './briefText';
import { LevelGoals, LevelVideoButton, StarRule } from './RoleBrief';
import { myBestText } from './Leaderboard';

const LEVEL_ICON: Record<LevelId, string> = { L1: '🌱', L2: '🧪', L3: '🔥', L4: '🏆' };

/**
 * แผนที่ด่าน (P61 / SPEC § 4.52) — แตะจุดเพื่ออ่านบทบาทและวิธีเล่น; รอบที่เล่นอยู่เปลี่ยนเมื่อกดเริ่มเท่านั้น
 * onDone = เข้าเกมแล้ว ให้ปิดแผนที่
 */
export function LevelMap({ onDone }: { onDone: () => void }) {
  const levels = useLabStore((s) => s.snapshot?.levels);
  const current = useLabStore((s) => s.snapshot?.level?.id ?? null);
  const playing = useLabStore((s) => s.snapshot?.game.status === 'playing');
  const devUnlockAll = useLabStore((s) => s.snapshot?.devUnlockAll ?? false);
  const error = useLabStore((s) => s.commandError);
  // W6: คะแนนดีที่สุดของฉันจาก Server (เมื่อ Login)
  const signedIn = useAuthStore((s) => s.status === 'signedIn');
  const myScores = useScoreStore((s) => s.myScores);
  useEffect(() => {
    if (signedIn) void refreshMyScores();
  }, [signedIn]);
  const [picked, setPicked] = useState<LevelId | null>(null);
  const [busy, setBusy] = useState(false);

  const level = levels?.find((l) => l.id === (picked ?? current ?? 'L1'));
  if (!levels || !level) return <p className="p-6">กำลังรอข้อมูลด่าน…</p>;
  const text = ROLE_BRIEF[level.id];
  const no = level.id.slice(1);
  const resumable = playing && current === level.id;

  // เลือกด่าน + เริ่มปลูกในครั้งเดียว: อ่านภารกิจจากแผนที่แล้ว ไม่ต้องเด้ง Role Brief ซ้ำ
  const start = async () => {
    setBusy(true);
    const selected = await sendCommand({ type: 'selectLevel', levelId: level.id });
    if (selected) await sendCommand({ type: 'startGame' });
    setBusy(false);
    if (selected) onDone();
  };

  return <div className="level-map">
    {devUnlockAll && <p role="note" className="map-note">
      {DEMO ? '🧪 Demo: ปลดล็อกทุกด่าน — Simulation รันในเบราว์เซอร์นี้ รีเฟรชหน้าแล้วเริ่มใหม่' : '🔓 โหมดผู้พัฒนา: ปลดล็อกทุกด่าน (npm run dev — ห้องเรียนใช้ npm run serve จะล็อกตามปกติ)'}
    </p>}
    <ol className="map-path">
      {levels.map((l) => <li key={l.id}>
        <button type="button" className={`map-node ${l.unlocked ? '' : 'map-locked'}`} aria-pressed={l.id === level.id} onClick={() => setPicked(l.id)}>
          <span className="map-dot" aria-hidden="true">{l.unlocked ? LEVEL_ICON[l.id] : '🔒'}</span>
          <span className="map-no">ด่าน {l.id.slice(1)}</span>
          <span className="map-rank">{ROLE_BRIEF[l.id].rank}</span>
          <span className="map-stars" aria-label={l.unlocked ? `ได้ ${l.bestStars} จาก 3 ดาว` : 'ยังล็อก'}>{'★'.repeat(l.bestStars)}{'☆'.repeat(3 - l.bestStars)}</span>
        </button>
      </li>)}
    </ol>

    <section className="map-detail" aria-label={`ด่าน ${no}`} aria-live="polite">
      <div className="map-intro">
        <img key={text.pose} src={`${import.meta.env.BASE_URL}mascot/${text.pose}`} alt="" draggable={false} />
        <div>
          <span className="brief-rank">{text.rank}</span>
          <h3 className="map-title">ด่าน {no}: {level.title}</h3>
          <p className="map-speech">{text.speech}</p>
        </div>
      </div>
      <LevelGoals level={level} />
      <div className="map-how"><h4>เล่นยังไง</h4><LevelVideoButton id={level.id} /></div>
      <ul className="map-play">
        {text.play.map((p) => <li key={p.see}>
          <span className="map-play-icon" aria-hidden="true">{p.icon}</span>
          <span className="map-see">{p.see}</span>
          <span className="map-act">{p.act}</span>
        </li>)}
      </ul>
      <StarRule level={level} />
      {signedIn && myScores && <p className="map-best">{myBestText(myScores.find((m) => m.levelId === level.id))}</p>}
    </section>

    {/* P57 (SPEC § 4.48): Free Play ยังไม่เปิด */}
    <p className="map-free">🧑‍🔬 Free Play — 🚧 เร็ว ๆ นี้ ยังไม่เปิดให้เล่น</p>

    <div className="map-actions">
      {error && <p role="alert" className="map-error">{error}</p>}
      {playing && !resumable && level.unlocked && <p className="map-warn">รอบของด่าน {current?.slice(1) ?? ''} ที่เล่นค้างอยู่จะจบลง</p>}
      {resumable
        ? <div className="map-buttons">
          <button type="button" className="game-btn" onClick={onDone}>เล่นต่อ</button>
          <button type="button" className="game-btn game-btn-alt" disabled={busy} onClick={() => void start()}>เริ่มใหม่</button>
        </div>
        : <button type="button" className="game-btn" disabled={!level.unlocked || busy} onClick={() => void start()}>
          {level.unlocked ? `เริ่มด่าน ${no}` : `🔒 ผ่านด่าน ${Number(no) - 1} ก่อน`}
        </button>}
    </div>
  </div>;
}
