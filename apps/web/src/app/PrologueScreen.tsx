import { useEffect, useRef, useState, type KeyboardEvent } from 'react';
import { VideoButton } from '../game/VideoButton';
import { STORY_VIDEO } from '../game/videos';
import { PROLOGUE } from './prologue';

/**
 * บทนำแบบกล่องคำพูด (P59 / SPEC § 4.50) — เปิดทับหน้า Home
 * <dialog> จัดการ Focus trap/Escape; แตะที่ใดก็ได้ = ประโยคถัดไป
 */
export function PrologueScreen({ onDone }: { onDone: () => void }) {
  const ref = useRef<HTMLDialogElement>(null);
  const [index, setIndex] = useState(0);
  const line = PROLOGUE[index]!;
  const last = index === PROLOGUE.length - 1;

  useEffect(() => {
    const dialog = ref.current!;
    dialog.showModal();
    // โหลดท่าถัดไปไว้ก่อน ภาพจะได้ไม่กะพริบตอนเปลี่ยนประโยค
    for (const l of PROLOGUE) new Image().src = `${import.meta.env.BASE_URL}mascot/${l.pose}`;
    return () => dialog.close();
  }, []);

  const next = () => (last ? onDone() : setIndex(index + 1));
  const onKeyDown = (e: KeyboardEvent) => {
    if (e.key === 'ArrowRight') next();
    else if (e.key === 'ArrowLeft') setIndex(Math.max(0, index - 1));
  };

  return <dialog ref={ref} className="prologue" aria-label="เรื่องราว" onCancel={(e) => { e.preventDefault(); onDone(); }}
    onKeyDown={onKeyDown} onClick={next}>
    <img key={line.pose} className="prologue-pose" src={`${import.meta.env.BASE_URL}mascot/${line.pose}`} alt="" draggable={false} />
    <div className="prologue-box">
      <span className="prologue-name">AP</span>
      <p className="prologue-text" aria-live="polite">{line.text}</p>
      <div className="prologue-foot">
        <span className="prologue-dots" role="img" aria-label={`${index + 1} จาก ${PROLOGUE.length}`}>
          {PROLOGUE.map((l, i) => <i key={l.pose} className={i <= index ? 'on' : ''} />)}
        </span>
        {/* คลิกปุ่มไหลขึ้นไปที่ dialog → next ครั้งเดียว */}
        <button type="button" autoFocus className="prologue-next">{last ? 'พร้อมแล้ว!' : 'ต่อไป ▶'}</button>
      </div>
    </div>
    {/* คลิก/คีย์ในปุ่มและหน้าต่างวิดีโอต้องไม่ไหลไปเปลี่ยนประโยค */}
    <div className="prologue-tools" onClick={(e) => e.stopPropagation()} onKeyDown={(e) => e.stopPropagation()}>
      <VideoButton video={STORY_VIDEO} className="prologue-skip">🎬 ดูเป็นวิดีโอ</VideoButton>
      <button type="button" className="prologue-skip" onClick={onDone}>ข้าม ⏭</button>
    </div>
  </dialog>;
}
