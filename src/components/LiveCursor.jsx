import { useEffect, useRef } from "react";

/**
 * Custom live cursor with three styles (pick one with the cursor picker in the navbar):
 *  - aurora:    glowing dot + eased ring + comet trail + dot-grid "lens" under the pointer
 *  - spotlight: a large soft light that follows the pointer, plus the dot-grid lens
 *  - sparks:    small particles in the sentiment colours that drift off the pointer
 * Cards (.glass) also receive --mx/--my so their border lights up where you point.
 * Only active for fine pointers (mouse/trackpad); touch devices keep the normal behaviour.
 */
export const CURSOR_STYLES = ["aurora", "spotlight", "sparks"];

const INTERACTIVE = "a,button,[role='button'],label,select,summary,input[type='checkbox'],input[type='radio'],input[type='file'],.cursor-pointer";
const TEXT_FIELD = "input:not([type='checkbox']):not([type='radio']):not([type='file']):not([type='range']),textarea,[contenteditable='true']";

export default function LiveCursor({ variant = "aurora", theme }) {
  const dotRef = useRef(null);
  const ringRef = useRef(null);
  const ringInner = useRef(null);
  const lensRef = useRef(null);
  const canvasRef = useRef(null);

  useEffect(() => {
    if (!window.matchMedia("(pointer: fine)").matches) return undefined;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const root = document.documentElement;
    const dot = dotRef.current;
    const ring = ringRef.current;
    const inner = ringInner.current;
    const lens = lensRef.current;
    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d");

    // Colours come from the active theme (CSS variables), so switching theme re-runs this effect
    const css = getComputedStyle(root);
    const curRgb = css.getPropertyValue("--cur-rgb").trim() || "150,160,255";
    const sparkColors = (css.getPropertyValue("--spark-palette").replace(/["']/g, "").trim() || "61,220,151|255,111,140|136,144,255|90,215,255").split("|");

    const showRing = variant === "aurora" || variant === "spotlight";
    const showLens = variant === "aurora" || variant === "spotlight";

    let dpr = 1;
    const resize = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = window.innerWidth * dpr;
      canvas.height = window.innerHeight * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();

    const mouse = { x: -200, y: -200 };
    const eased = { x: -200, y: -200 };
    const last = { x: null, y: null };
    const trail = [];
    const sparks = [];
    let shown = false;
    let running = false;
    let lastMove = 0;
    const TRAIL_MS = 420;

    const setVisible = (v) => {
      shown = v;
      dot.style.opacity = v ? "1" : "0";
      ring.style.opacity = v && showRing ? "1" : "0";
      lens.style.opacity = v && showLens ? "1" : "0";
    };

    const frame = (now) => {
      const k = reduce ? 1 : variant === "spotlight" ? 0.12 : 0.2;
      eased.x += (mouse.x - eased.x) * k;
      eased.y += (mouse.y - eased.y) * k;

      dot.style.transform = `translate3d(${mouse.x}px,${mouse.y}px,0)`;
      ring.style.transform = `translate3d(${eased.x}px,${eased.y}px,0)`;
      const half = variant === "spotlight" ? 310 : 310;
      lens.style.transform = `translate3d(${eased.x - half}px,${eased.y - half}px,0)`;
      // keep the dot grid fixed to the page while the lens moves over it
      lens.style.backgroundPosition = `${-(eased.x - half)}px ${-(eased.y - half)}px`;

      ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);

      if (!reduce && variant === "aurora") {
        while (trail.length && now - trail[0].t > TRAIL_MS) trail.shift();
        for (let i = 1; i < trail.length; i++) {
          const a = trail[i - 1];
          const b = trail[i];
          const life = 1 - (now - b.t) / TRAIL_MS;
          ctx.beginPath();
          ctx.moveTo(a.x, a.y);
          ctx.lineTo(b.x, b.y);
          ctx.lineCap = "round";
          ctx.lineWidth = 1 + 5 * life;
          ctx.strokeStyle = `rgba(${curRgb},${0.55 * life})`;
          ctx.stroke();
        }
      }

      if (!reduce && variant === "sparks") {
        for (let i = sparks.length - 1; i >= 0; i--) {
          const p = sparks[i];
          p.life -= 0.022;
          if (p.life <= 0) {
            sparks.splice(i, 1);
            continue;
          }
          p.x += p.vx;
          p.y += p.vy;
          p.vy += 0.02; // slight gravity
          ctx.beginPath();
          ctx.fillStyle = `rgba(${p.c},${0.85 * p.life})`;
          ctx.arc(p.x, p.y, p.r * (0.4 + p.life), 0, Math.PI * 2);
          ctx.fill();
        }
      }

      const settled = Math.abs(mouse.x - eased.x) < 0.3 && Math.abs(mouse.y - eased.y) < 0.3;
      if (settled && !trail.length && !sparks.length && now - lastMove > 600) {
        running = false;
        return;
      }
      requestAnimationFrame(frame);
    };
    const start = () => {
      if (!running) {
        running = true;
        requestAnimationFrame(frame);
      }
    };

    const emitSparks = () => {
      if (last.x === null) {
        last.x = mouse.x;
        last.y = mouse.y;
      }
      const dist = Math.hypot(mouse.x - last.x, mouse.y - last.y);
      const count = Math.min(4, Math.floor(dist / 7));
      for (let i = 0; i < count; i++) {
        const t = (i + 1) / count;
        sparks.push({
          x: last.x + (mouse.x - last.x) * t,
          y: last.y + (mouse.y - last.y) * t,
          vx: (Math.random() - 0.5) * 1.4,
          vy: (Math.random() - 0.8) * 1.2,
          r: 1.6 + Math.random() * 2.2,
          life: 1,
          c: sparkColors[Math.floor(Math.random() * sparkColors.length)],
        });
      }
      if (count) {
        last.x = mouse.x;
        last.y = mouse.y;
      }
      if (sparks.length > 160) sparks.splice(0, sparks.length - 160);
    };

    const onMove = (e) => {
      mouse.x = e.clientX;
      mouse.y = e.clientY;
      lastMove = performance.now();
      if (!shown) {
        eased.x = mouse.x;
        eased.y = mouse.y;
        last.x = mouse.x;
        last.y = mouse.y;
        setVisible(true);
      }
      if (!reduce && variant === "aurora") trail.push({ x: mouse.x, y: mouse.y, t: lastMove });
      if (!reduce && variant === "sparks") emitSparks();

      const target = e.target instanceof Element ? e.target : null;
      const overText = !!target?.closest(TEXT_FIELD);
      dot.style.opacity = overText ? "0" : "1";
      ring.style.opacity = overText || !showRing ? "0" : "1";
      inner.classList.toggle("is-hover", !overText && !!target?.closest(INTERACTIVE));

      const card = target?.closest(".glass");
      if (card) {
        const r = card.getBoundingClientRect();
        card.style.setProperty("--mx", `${e.clientX - r.left}px`);
        card.style.setProperty("--my", `${e.clientY - r.top}px`);
      }
      start();
    };
    const onDown = () => inner.classList.add("is-press");
    const onUp = () => inner.classList.remove("is-press");
    const onLeave = () => setVisible(false);

    root.classList.add("has-cursor");
    window.addEventListener("mousemove", onMove, { passive: true });
    window.addEventListener("mousedown", onDown);
    window.addEventListener("mouseup", onUp);
    window.addEventListener("resize", resize);
    document.addEventListener("mouseleave", onLeave);

    return () => {
      root.classList.remove("has-cursor");
      window.removeEventListener("mousemove", onMove);
      window.removeEventListener("mousedown", onDown);
      window.removeEventListener("mouseup", onUp);
      window.removeEventListener("resize", resize);
      document.removeEventListener("mouseleave", onLeave);
      ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
      dot.style.opacity = "0";
      ring.style.opacity = "0";
      lens.style.opacity = "0";
    };
  }, [variant, theme]);

  return (
    <>
      <div ref={lensRef} className="cursor-lens" aria-hidden="true" />
      <canvas ref={canvasRef} className="cursor-trail" aria-hidden="true" />
      <div ref={ringRef} className="cursor-layer" style={{ opacity: 0 }} aria-hidden="true">
        <div ref={ringInner} className="cursor-ring" data-variant={variant} />
      </div>
      <div ref={dotRef} className="cursor-layer" style={{ opacity: 0 }} aria-hidden="true">
        <div className="cursor-dot" data-variant={variant} />
      </div>
    </>
  );
}