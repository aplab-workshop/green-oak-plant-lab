import { useEffect, useRef, useState } from 'react';
import { LogOut, Play, UserRound } from 'lucide-react';
import { PlantView } from '../scene/PlantView';
import { DEMO } from '../demo/mode';
import { initAuth, logout, useAuthStore } from '../store/authStore';
import { AuthDialog } from './AuthDialog';
import { LeaderboardPanel } from '../game/Leaderboard';
import { LevelSelect } from '../game/LevelScreens';
import { useLabStore } from '../store/labStore';
import { DetailDialog } from './DetailDialog';
import { homeGate, homeGreeting, type HomeTarget } from './homeModel';
import { markPrologueSeen, prologueSeen, shouldPlayPrologue } from './prologue';
import { PrologueScreen } from './PrologueScreen';
import { sendCommand } from '../store/api';

/**
 * หน้า Home / Main Menu (P58 / SPEC § 4.49) — Overlay บนฉาก 3D เดิมแบบไม่มี HUD
 * เริ่มเกม → เข้า HUD ปกติ · ด่าน → เลือกแล้วเข้าเกม · อันดับ (เมื่อ Login)
 * P59 (SPEC § 4.50): ครั้งแรกแทรก Prologue ก่อนไปต่อ · ปุ่มเรื่องราวดูซ้ำได้
 * W2 (SPEC § 4.39): ระบบบัญชีเปิด → ต้อง Login หรือเลือก Guest ก่อน แล้วไปต่อยังสิ่งที่กดไว้
 */
export function HomeScreen({ onPlay }: { onPlay: () => void }) {
  const [levels, setLevels] = useState(false);
  /** สิ่งที่ผู้เล่นกดไว้ก่อน Login — null = ไม่ได้เปิดหน้าต่าง Login */
  const [auth, setAuth] = useState<HomeTarget | null>(null);
  const [board, setBoard] = useState(false);
  /** Prologue ที่เปิดอยู่: ดูจบแล้วไปไหน (home = ดูซ้ำ กลับหน้าเดิม) */
  const [story, setStory] = useState<HomeTarget | 'home' | null>(null);
  const status = useAuthStore((s) => s.status);
  const player = useAuthStore((s) => s.player);
  const message = useAuthStore((s) => s.message);
  const resuming = useLabStore((s) => s.snapshot?.game.status === 'playing');

  useEffect(() => {
    if (useAuthStore.getState().status === 'checking') void initAuth();
  }, []);
  // W7: Server ฟรีบน Cloud หลับเมื่อไม่มีคนใช้ — เชื่อมต่อนานเกิน 4 s บอกให้รอ
  const [slow, setSlow] = useState(false);
  useEffect(() => {
    if (status !== 'checking') return setSlow(false);
    const t = setTimeout(() => setSlow(true), 4000);
    return () => clearTimeout(t);
  }, [status]);

  const gate = homeGate(status);
  // ปุ่มหลักถูกปิดระหว่างเชื่อมต่อ autoFocus จึงไม่ติด — พร้อมแล้วค่อย Focus ให้กด Enter เริ่มได้
  const primary = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    if (gate !== 'wait' && document.activeElement === document.body) primary.current?.focus();
  }, [gate]);
  const go = (target: HomeTarget) => (target === 'play' ? onPlay() : setLevels(true));
  const open = (target: HomeTarget) => (shouldPlayPrologue(prologueSeen(), resuming) ? setStory(target) : go(target));
  const replayStory = () => {
    const snap = useLabStore.getState().snapshot;
    if (snap?.game.status === 'playing' && !snap.paused) void sendCommand({ type: 'pause' });
    setStory('home');
  };
  const storyDone = () => {
    markPrologueSeen();
    setStory(null);
    if (story && story !== 'home') go(story);
  };
  const request = (target: HomeTarget) => {
    if (gate === 'go') open(target);
    else if (gate === 'login') setAuth(target);
  };

  return <div className="home-screen">
    <div className="home-scene" aria-hidden="true"><PlantView home /></div>
    <div className="home-shade" />
    {status === 'signedIn' && player && <div className="home-account">
      <span className="home-account-name"><UserRound size={16} /> {player.username}</span>
      <button type="button" className="home-account-logout" onClick={logout}><LogOut size={15} /> ออกจากระบบ</button>
    </div>}
    {status === 'guest' && <div className="home-account">
      <span className="home-account-name text-slate-600"><UserRound size={16} /> ผู้เยี่ยมชม · ไม่บันทึก</span>
      <button type="button" className="home-account-logout" onClick={() => setAuth('play')}>เข้าสู่ระบบ</button>
    </div>}
    <section className="home-menu" aria-label="เมนูหลัก">
      <header className="home-title">
        <h1><span>GREEN</span> <span>OAK</span></h1>
        <p>ภารกิจผู้ดูแลเรือนกระจก</p>
      </header>
      <div className="home-actions">
        <div className="home-buttons">
          <button ref={primary} type="button" className="home-btn home-btn-primary" onClick={() => request('play')} disabled={gate === 'wait'}>
            <Play size={28} fill="currentColor" aria-hidden /> {status === 'checking' ? 'กำลังเชื่อมต่อ…' : resuming ? 'เล่นต่อ' : 'เริ่มเกม'}
          </button>
          <div className="home-minis">
            <button type="button" className="home-mini" onClick={() => request('levels')} disabled={gate === 'wait'}>
              <span aria-hidden>🗺️</span> ด่าน
            </button>
            {status === 'signedIn' && <button type="button" className="home-mini" onClick={() => setBoard(true)}>
              <span aria-hidden>🏆</span> อันดับ
            </button>}
            <button type="button" className="home-mini" onClick={replayStory}>
              <span aria-hidden>🎬</span> เรื่องราว
            </button>
          </div>
          {status === 'checking' && slow && <p role="status" className="home-auth-error">
            ⏳ Server กำลังตื่น (แพ็กเกจฟรีหลับเมื่อไม่มีคนใช้) อาจใช้เวลาถึง 1 นาที
          </p>}
          {status === 'error' && <p role="alert" className="home-auth-error">
            {message} <button type="button" className="underline" onClick={() => void initAuth()}>ลองใหม่</button>
          </p>}
        </div>
        {/* P54: Mascot โบกมือ เด้งแบบ Idle (DOM + CSS ไม่ใช่วัตถุในฉาก 3D) */}
        <figure className="home-mascot" aria-hidden="true">
          <figcaption className="home-say">{homeGreeting(resuming)}</figcaption>
          <img src={`${import.meta.env.BASE_URL}mascot/wave.png`} alt="" draggable={false} />
          <span className="home-mascot-shadow" />
        </figure>
      </div>
      {DEMO && <p className="home-note">🧪 Demo — Simulation ในเบราว์เซอร์ (Mock PLC)</p>}
    </section>
    {/* W8b: ทางเข้าหน้าครู (แท็บใหม่) — แสดงเมื่อระบบบัญชีเปิด; เข้าใช้ได้ต้องมี ADMIN_KEY */}
    {status !== 'off' && status !== 'checking' && (
      <a className="home-admin-link" href={`${window.location.pathname}?admin`} target="_blank" rel="noopener">
        🧑‍🏫 สำหรับครู
      </a>
    )}
    {story && <PrologueScreen onDone={storyDone} />}
    {levels && <DetailDialog title="🗺️ เลือกด่าน" close={() => setLevels(false)}>
      <LevelSelect onDone={onPlay} />
    </DetailDialog>}
    {board && <DetailDialog title="🏆 ตารางอันดับ" close={() => setBoard(false)}>
      <LeaderboardPanel />
    </DetailDialog>}
    {auth && <AuthDialog close={() => setAuth(null)} onDone={() => { setAuth(null); open(auth); }} />}
  </div>;
}
