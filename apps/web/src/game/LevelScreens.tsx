import { useState } from 'react';
import { SCORE_REJECT_TEXT, type HistorySample, type LabSnapshot } from '@gol/shared';
import { useLabStore } from '../store/labStore';
import { useAuthStore } from '../store/authStore';
import { useScoreStore } from '../store/scoreStore';
import { LeaderboardPanel } from './Leaderboard';
import { sendCommand } from '../store/api';

/** โตเฉลี่ย +g ต่อต้นจาก History จุดแรกของรอบ */
export function averageGain(s: LabSnapshot, history: readonly HistorySample[]): number | null {
  const first = history[0];
  if (!first) return null;
  const dead = new Set(s.game.deadPlantIds);
  const alive = s.plants.filter((p) => !dead.has(p.id));
  if (!alive.length) return null;
  return alive.reduce((a, p) => a + p.biomassG, 0) / alive.length - first.avgBiomassG;
}

/** หน้าผ่านด่าน */
export function WinScreen({ onLevels, onClose }: { onLevels: () => void; onClose: () => void }) {
  const s = useLabStore((st) => st.snapshot);
  const history = useLabStore((st) => st.history);
  if (!s || s.game.status !== 'won') return null;
  const g = s.game;
  const dead = new Set(g.deadPlantIds);
  const gain = averageGain(s, history);
  const levels = s.levels;
  const idx = levels.findIndex((l) => l.id === s.level?.id);
  const next = idx >= 0 ? levels[idx + 1] : undefined;
  return (
    <WinBody s={s} gain={gain} dead={dead} next={next} onLevels={onLevels} onClose={onClose} />
  );
}

/** W6: ผลการบันทึกคะแนนบน Server ของรอบนี้ */
function SubmitStatus({ round }: { round: string }) {
  const status = useAuthStore((s) => s.status);
  const submit = useScoreStore((s) => (s.lastSubmit?.round === round ? s.lastSubmit.response.score : undefined));
  if (status === 'guest') return <p className="text-sm text-slate-500">☁️ ไม่ได้บันทึกคะแนน (ผู้เยี่ยมชม) — Login เพื่อขึ้นตารางอันดับ</p>;
  if (status !== 'signedIn') return null;
  if (!submit) return <p className="text-xs text-slate-500">☁️ กำลังบันทึกคะแนน…</p>;
  if (submit.ranked) return <p className="text-sm font-semibold text-sky-800">☁️ บันทึกคะแนนแล้ว{submit.rank !== null && ` · อันดับ #${submit.rank} ของด่านนี้`}</p>;
  return <p className="text-sm text-amber-800">☁️ บันทึกแล้วแต่ไม่นับอันดับ: {submit.reasons.map((r) => SCORE_REJECT_TEXT[r]).join(', ')}</p>;
}

function WinBody({ s, gain, dead, next, onLevels, onClose }: {
  s: LabSnapshot; gain: number | null; dead: Set<number>; next: LabSnapshot['levels'][number] | undefined; onLevels: () => void; onClose: () => void;
}) {
  const g = s.game;
  const signedIn = useAuthStore((st) => st.status === 'signedIn');
  const [board, setBoard] = useState(false);
  return (
    <div className="space-y-4 p-6">
      <div className="text-center">
        <p className="text-5xl">{'⭐'.repeat(g.stars)}{'☆'.repeat(3 - g.stars)}</p>
        <p className="mt-2 text-xl font-bold text-emerald-900">ผ่านด่าน{s.level ? ` ${s.level.id.slice(1)}` : ''}!</p>
        <p className="text-sm text-slate-600">
          คะแนน {g.score} (โบนัส +{g.harvestBonus}) · ผลผลิต {g.yieldG?.toFixed(0) ?? '—'} g · ใช้เวลา {(g.elapsedS / 86400).toFixed(1)} วัน
          {g.energyBudgetKWh !== null && ` · ไฟ ${g.energyKWh.toFixed(1)}/${g.energyBudgetKWh} kWh`}
        </p>
        {g.overflowL > 0 && <p className="mt-1 text-sm text-rose-700">💧 น้ำล้น {g.overflowL.toFixed(1)} L · ⚡ {g.overflowKWh.toFixed(3)} kWh · หักคะแนน −{g.overflowPenalty}</p>}
        {gain !== null && <p className="mt-1 text-sm font-semibold text-emerald-700">ผักโตขึ้นเฉลี่ย +{gain.toFixed(1)} g ต่อต้น</p>}
        <div className="mt-2"><SubmitStatus round={`${s.labId}:${s.runId}`} /></div>
      </div>
      <ul className="grid grid-cols-3 gap-2 text-center text-xs sm:grid-cols-6">
        {s.plants.map((p) => (
          <li key={p.id} className={`rounded-lg p-2 ${dead.has(p.id) ? 'bg-slate-100 text-slate-400' : 'bg-emerald-50 text-emerald-900'}`}>
            <span className="block">ต้น {p.id}</span>
            <b className="block text-sm">{dead.has(p.id) ? 'ตาย' : `${p.biomassG.toFixed(0)} g`}</b>
          </li>
        ))}
      </ul>
      <ul className="text-xs text-slate-600">
        <li>{'⭐'} ผ่านด่าน</li>
        <li>{g.stars >= 2 ? '⭐' : '☆'} ไม่มีผักตาย</li>
        <li>{g.stars >= 3 ? '⭐' : '☆'} สุขภาพเฉลี่ย ≥ 85% และไฟไม่เกินงบ</li>
      </ul>
      <div className="flex flex-wrap justify-center gap-3">
        {next?.unlocked && (
          <button type="button" className="rounded-xl bg-emerald-700 px-5 py-2 text-sm font-semibold text-white" onClick={async () => {
            if (await sendCommand({ type: 'selectLevel', levelId: next.id })) onClose();
          }}>
            ด่านถัดไป: {next.title} →
          </button>
        )}
        <button type="button" className="rounded-xl border px-4 py-2 text-sm" onClick={async () => {
          if (await sendCommand({ type: 'reset' })) onClose();
        }}>
          เล่นซ้ำ
        </button>
        <button type="button" className="rounded-xl border px-4 py-2 text-sm" onClick={onLevels}>
          เลือกด่าน
        </button>
        {signedIn && s.level && (
          <button type="button" className="rounded-xl border px-4 py-2 text-sm" onClick={() => setBoard((b) => !b)}>
            🏆 {board ? 'ซ่อนตารางอันดับ' : 'ตารางอันดับ'}
          </button>
        )}
      </div>
      {board && s.level && <LeaderboardPanel initialLevel={s.level.id} />}
    </div>
  );
}
