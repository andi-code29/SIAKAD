import { useCallback, useEffect, useRef, useState } from 'react';

type LineTone = 'default' | 'ok' | 'warn' | 'alert' | 'dim';

interface BootLine {
  text: string;
  tone: LineTone;
  delay: number;
}

const BOOT_LINES: BootLine[] = [
  { text: 'root@siakad-guard:~# ./init --audit --mode=dss05', tone: 'default', delay: 250 },
  { text: '[ OK ] Memuat kernel pemantauan v4.2.0', tone: 'ok', delay: 260 },
  { text: '[ OK ] Menghubungkan sensor IDS ke gateway kampus', tone: 'ok', delay: 240 },
  { text: '[....] Memindai port 22, 80, 443, 3306, 8080', tone: 'dim', delay: 320 },
  { text: '[WARN] 3 percobaan brute force terdeteksi dari 203.0.113.47', tone: 'warn', delay: 300 },
  { text: '[ALRT] Pola SQL injection: /krs/submit?id=1 OR 1=1--', tone: 'alert', delay: 300 },
  { text: '[ OK ] Firewall adaptif aktif, IP berisiko diblokir', tone: 'ok', delay: 260 },
  { text: '[ OK ] Memetakan kontrol COBIT 2019 DSS05.01 - DSS05.07', tone: 'ok', delay: 260 },
  { text: '[ OK ] Enkripsi kanal TLS 1.3 terverifikasi', tone: 'ok', delay: 240 },
  { text: '>> Mendekripsi sesi operator...', tone: 'default', delay: 380 },
];

const TONE_CLASS: Record<LineTone, string> = {
  default: 'text-[var(--hx-phosphor)]',
  ok: 'text-[var(--hx-phosphor)]',
  warn: 'text-[var(--hx-warn)]',
  alert: 'text-[var(--hx-alert)]',
  dim: 'text-[var(--hx-dim)]',
};

const MATRIX_GLYPHS = '0123456789ABCDEF01010110<>/{}[]#$%&*=+:;SIAKAD';
const EXIT_DURATION_MS = 700;

function MatrixRain({ reducedMotion }: { reducedMotion: boolean }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;

    const fontSize = 16;
    let columns: number[] = [];
    let frameId = 0;
    let lastTime = 0;

    const resize = () => {
      const dpr = window.devicePixelRatio || 1;
      canvas.width = window.innerWidth * dpr;
      canvas.height = window.innerHeight * dpr;
      canvas.style.width = `${window.innerWidth}px`;
      canvas.style.height = `${window.innerHeight}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const count = Math.ceil(window.innerWidth / fontSize);
      columns = Array.from({ length: count }, () => Math.random() * -50);
    };

    const draw = (time: number) => {
      frameId = requestAnimationFrame(draw);
      if (time - lastTime < 50) return;
      lastTime = time;

      ctx.fillStyle = 'rgba(5, 10, 9, 0.12)';
      ctx.fillRect(0, 0, window.innerWidth, window.innerHeight);
      ctx.font = `${fontSize}px "IBM Plex Mono", monospace`;

      columns.forEach((y, i) => {
        const char = MATRIX_GLYPHS[Math.floor(Math.random() * MATRIX_GLYPHS.length)];
        const x = i * fontSize;
        const py = y * fontSize;
        ctx.fillStyle = Math.random() > 0.975 ? '#d7ffe9' : 'rgba(57, 217, 138, 0.55)';
        ctx.fillText(char, x, py);
        columns[i] = py > window.innerHeight && Math.random() > 0.975 ? 0 : y + 1;
      });
    };

    resize();
    window.addEventListener('resize', resize);
    if (!reducedMotion) frameId = requestAnimationFrame(draw);

    return () => {
      cancelAnimationFrame(frameId);
      window.removeEventListener('resize', resize);
    };
  }, [reducedMotion]);

  return <canvas ref={canvasRef} className="absolute inset-0 opacity-40" aria-hidden="true" />;
}

export function HackerIntro({ onFinish }: { onFinish: () => void }) {
  const [reducedMotion] = useState(
    () => window.matchMedia('(prefers-reduced-motion: reduce)').matches
  );
  const [visibleCount, setVisibleCount] = useState(reducedMotion ? BOOT_LINES.length : 0);
  const [isExiting, setIsExiting] = useState(false);
  const finishedRef = useRef(false);

  const bootDone = visibleCount >= BOOT_LINES.length;
  const progress = Math.round((visibleCount / BOOT_LINES.length) * 100);

  const finish = useCallback(() => {
    if (finishedRef.current) return;
    finishedRef.current = true;
    setIsExiting(true);
    window.setTimeout(onFinish, reducedMotion ? 0 : EXIT_DURATION_MS);
  }, [onFinish, reducedMotion]);

  useEffect(() => {
    if (bootDone) {
      const t = window.setTimeout(finish, 1500);
      return () => window.clearTimeout(t);
    }
    const t = window.setTimeout(
      () => setVisibleCount((c) => c + 1),
      BOOT_LINES[visibleCount].delay
    );
    return () => window.clearTimeout(t);
  }, [visibleCount, bootDone, finish]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' || e.key === 'Enter' || e.key === ' ') finish();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [finish]);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Intro sistem SIAKAD Guard"
      className={`hx-root fixed inset-0 z-[100] flex items-center justify-center overflow-hidden bg-[var(--hx-bg)] font-mono transition-all duration-700 ${
        isExiting ? 'opacity-0 scale-105 blur-sm' : 'opacity-100'
      }`}
    >
      <MatrixRain reducedMotion={reducedMotion} />
      <div className="hx-scanlines pointer-events-none absolute inset-0" aria-hidden="true" />

      <div className="relative z-10 flex w-full max-w-3xl flex-col gap-6 px-5">
        <div className="flex flex-col gap-2">
          <p className="text-xs uppercase tracking-[0.3em] text-[var(--hx-dim)]">
            Secure Terminal · Node 07
          </p>
          <h1
            className="hx-glitch text-balance text-4xl font-semibold tracking-tight text-[var(--hx-phosphor)] sm:text-6xl"
            data-text="SIAKAD_GUARD"
          >
            SIAKAD_GUARD
          </h1>
        </div>

        <div className="rounded-md border border-[var(--hx-border)] bg-[var(--hx-panel)] shadow-[0_0_40px_-10px_rgba(57,217,138,0.45)] backdrop-blur-sm">
          <div className="flex items-center justify-between gap-2 border-b border-[var(--hx-border)] px-4 py-2 text-xs text-[var(--hx-dim)]">
            <span>tty1 — audit-shell</span>
            <span className="tabular-nums">{progress}%</span>
          </div>

          <div className="flex min-h-72 flex-col gap-1 p-4 text-xs leading-relaxed sm:text-sm" aria-live="polite">
            {BOOT_LINES.slice(0, visibleCount).map((line) => (
              <p key={line.text} className={`hx-line ${TONE_CLASS[line.tone]}`}>
                {line.text}
              </p>
            ))}
            {!bootDone && (
              <span className="hx-cursor text-[var(--hx-phosphor)]" aria-hidden="true">
                _
              </span>
            )}
            {bootDone && (
              <p className="hx-granted mt-3 text-lg font-semibold tracking-[0.2em] text-[var(--hx-phosphor)] sm:text-2xl">
                {'> ACCESS GRANTED'}
              </p>
            )}
          </div>

          <div className="h-1 w-full bg-[var(--hx-border)]">
            <div
              className="h-full bg-[var(--hx-phosphor)] shadow-[0_0_12px_rgba(57,217,138,0.9)] transition-all duration-300"
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>

        <div className="flex items-center justify-between gap-4 text-xs text-[var(--hx-dim)]">
          <span>Tekan Enter atau Esc untuk melewati</span>
          <button
            type="button"
            onClick={finish}
            className="rounded border border-[var(--hx-border)] px-3 py-1.5 text-[var(--hx-phosphor)] transition-colors hover:bg-[var(--hx-phosphor)] hover:text-[var(--hx-bg)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[var(--hx-phosphor)] cursor-pointer"
          >
            {bootDone ? 'Masuk Dashboard' : 'Lewati Intro'}
          </button>
        </div>
      </div>
    </div>
  );
}
