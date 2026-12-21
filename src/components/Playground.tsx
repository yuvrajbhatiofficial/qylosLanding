import { AnimatePresence, motion } from "framer-motion";
import { FileText, RotateCcw, ShieldCheck } from "lucide-react";
import { useEffect, useRef, useState, type PointerEvent as Press } from "react";
import { VOICES } from "@/lib/samples";

interface Piece { id: number; from: number; voice: number; x: number; y: number }
interface Pull { from: number; x: number; y: number }
const MOST = 7;

function Typed({ text }: { text: string }) {
    const [n, setN] = useState(0);
    useEffect(() => {
        if (matchMedia("(prefers-reduced-motion: reduce)").matches) return setN(text.length);
        const timer = setInterval(() => setN((v) => (v >= text.length ? (clearInterval(timer), v) : v + 2)), 24);
        return () => clearInterval(timer);
    }, [text]);
    return <><span className="sr-only">{text}</span><span aria-hidden>{text.slice(0, n)}</span></>;
}

/** The one gesture of the app, for real: pull a wire out of a handle, let go, and a piece is written there. */
export default function Playground() {
    const board = useRef<HTMLDivElement>(null);
    const [size, setSize] = useState({ w: 1200, h: 640 });
    const [pieces, setPieces] = useState<Piece[]>([]);
    const [pull, setPull] = useState<Pull | null>(null);
    const [used, setUsed] = useState(false);
    const next = useRef(1);
    const touched = useRef(false);
    const small = size.w < 760;
    const repo = small ? { x: 14, y: 26, w: 158, h: 118 } : { x: Math.max(28, size.w * 0.06), y: size.h / 2 - 92, w: 260, h: 184 };
    const card = small ? { w: 176, h: 142 } : { w: 264, h: 148 };

    useEffect(() => {
        const see = new ResizeObserver(([e]) => setSize({ w: e.contentRect.width, h: e.contentRect.height }));
        see.observe(board.current!);
        return () => see.disconnect();
    }, []);
    // The first time the board is on screen, one wire pulls itself out to show how it goes.
    useEffect(() => {
        const eye = new IntersectionObserver(([e]) => {
            if (!e.isIntersecting) return;
            eye.disconnect();
            const { width: w, height: h } = e.boundingClientRect;
            const phone = w < 760;
            const from = phone ? { x: 172, y: 85 } : { x: Math.max(28, w * 0.06) + 260, y: h / 2 };
            const to = phone ? { x: w - 190, y: 250 } : { x: w * 0.4, y: h * 0.26 };
            const began = performance.now() + 500;
            const step = (now: number) => {
                if (touched.current) return setPull(null);
                const p = Math.min(1, Math.max(0, (now - began) / 1100)), q = p * p * (3 - 2 * p);
                if (p > 0) setPull({ from: 0, x: from.x + (to.x - from.x) * q, y: from.y + (to.y - from.y) * q });
                if (p < 1) return void requestAnimationFrame(step);
                setPull(null);
                setPieces((all) => (all.length ? all : [{ id: next.current++, from: 0, voice: 0, x: to.x, y: to.y - 74 }]));
            };
            requestAnimationFrame(step);
        }, { threshold: 0.55 });
        eye.observe(board.current!);
        return () => eye.disconnect();
    }, []);

    const inside = (x: number, y: number) => ({ x: Math.min(size.w - card.w - 14, Math.max(14, x)), y: Math.min(size.h - card.h - 14, Math.max(14, y)) });
    const spot = (e: { clientX: number; clientY: number }) => { const r = board.current!.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; };
    const out = (from: number) => {
        const p = pieces.find((x) => x.id === from);
        return p ? { x: p.x + card.w, y: p.y + card.h / 2 } : { x: repo.x + repo.w, y: repo.y + repo.h / 2 };
    };
    const add = (from: number, x: number, y: number) => {
        touched.current = true;
        setUsed(true);
        if (pieces.length >= MOST) return;
        const free = VOICES.findIndex((_, i) => !pieces.some((p) => p.voice === i));
        setPieces([...pieces, { id: next.current++, from, voice: free, ...inside(x, y) }]);
    };
    /** Without a mouse: Enter puts the next piece in the next free place */
    const addNear = () => {
        const places = small ? [[0.5, 0.05], [0.04, 0.3], [0.5, 0.33], [0.04, 0.56], [0.5, 0.6], [0.04, 0.8], [0.5, 0.82]] : [[0.38, 0.06], [0.38, 0.4], [0.38, 0.74], [0.7, 0.06], [0.7, 0.4], [0.7, 0.74], [0.54, 0.24]];
        const spots = places.map(([x, y]) => inside(size.w * x, size.h * y));
        const free = spots.find((s) => pieces.every((p) => Math.abs(p.x - s.x) > card.w || Math.abs(p.y - s.y) > card.h));
        const s = free ?? spots[pieces.length % spots.length];
        add(0, s.x, s.y);
    };
    const start = (e: Press<HTMLButtonElement>, from: number) => {
        touched.current = true;
        e.currentTarget.setPointerCapture(e.pointerId);
        setPull({ from, ...spot(e) });
    };
    const handle = (from: number) => ({
        onPointerDown: (e: Press<HTMLButtonElement>) => start(e, from),
        onPointerMove: (e: Press) => pull && setPull({ from, ...spot(e) }),
        onPointerCancel: () => setPull(null),
        onPointerUp: (e: Press) => {
            if (!pull) return;
            const p = spot(e), o = out(from);
            setPull(null);
            if (Math.hypot(p.x - o.x, p.y - o.y) > 36) add(from, p.x, p.y - card.h / 2);
            else if (from === 0) addNear();
        },
        onKeyDown: (e: React.KeyboardEvent) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); addNear(); } },
    });
    const drag = useRef<{ id: number; dx: number; dy: number } | null>(null);
    const wire = (a: { x: number; y: number }, b: { x: number; y: number }) => {
        const c = Math.max(36, Math.abs(b.x - a.x) / 2);
        return `M${a.x} ${a.y}C${a.x + c} ${a.y} ${b.x - c} ${b.y} ${b.x} ${b.y}`;
    };
    const o = out(0);
    const hint = { x: o.x + (small ? 74 : 190), y: o.y + (small ? 190 : 150) };
    return (
        <section id="try" className="relative scroll-mt-20 px-3 py-10 md:px-6">
            <div className="mx-auto max-w-[1400px]">
                <h2 className="big mb-10 text-center md:mb-14">Pull a thread. Get a post.</h2>
                <div ref={board} className="dots relative h-[620px] overflow-hidden rounded-[28px] border border-border md:h-[clamp(480px,70svh,680px)] md:rounded-[36px]">
                    <svg aria-hidden className="pointer-events-none absolute inset-0 h-full w-full text-foreground/45" fill="none" stroke="currentColor" strokeWidth="1.25">
                        {pieces.map((p) => <path key={p.id} strokeDasharray="5" className="wire" d={wire({ x: out(p.from).x + 8, y: out(p.from).y }, { x: p.x - 8, y: p.y + card.h / 2 })} />)}
                        {pull && <path d={wire({ x: out(pull.from).x + 8, y: out(pull.from).y }, pull)} />}
                        {!used && !pull && <path strokeDasharray="5" className="hint" d={wire({ x: o.x + 8, y: o.y }, hint)} />}
                    </svg>
                    {!used && !pull && <span aria-hidden className="hint absolute h-7 w-7 rounded-full border border-foreground/50" style={{ left: hint.x - 14, top: hint.y - 14 }} />}

                    <article className="glass absolute rounded-3xl p-4 md:p-5" style={{ left: repo.x, top: repo.y, width: repo.w, height: repo.h }}>
                        <p className="text-xs text-muted-foreground md:text-sm">maya</p>
                        <p className="font-mono text-base md:text-2xl">pocket-notes</p>
                        <p className="mt-2 flex items-center gap-1.5 text-xs text-muted-foreground md:mt-5 md:text-sm"><FileText className="h-3.5 w-3.5 shrink-0" /> 14 files read</p>
                        <p className="mt-1.5 flex items-center gap-1.5 text-xs text-muted-foreground md:mt-2 md:text-sm"><ShieldCheck className="h-3.5 w-3.5 shrink-0" /> 3 secrets kept</p>
                        <button type="button" {...handle(0)} disabled={pieces.length >= MOST} aria-label="Write a piece from pocket-notes. Drag to choose where it goes." className="grab right-[-22px]"><i className={`handle handle-out ${used ? "" : "beat"}`} /></button>
                    </article>
                    <AnimatePresence>
                        {pieces.map((p) => {
                            const v = VOICES[p.voice];
                            return (
                                <motion.article
                                    key={p.id} initial={{ opacity: 0, scale: 0.6 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.6 }} transition={{ type: "spring", stiffness: 320, damping: 24 }}
                                    className="glass absolute rounded-3xl" style={{ left: p.x, top: p.y, width: card.w, height: card.h, transformOrigin: "0 50%" }}
                                >
                                    <i className="handle handle-in -left-2 top-1/2 -translate-y-1/2" />
                                    <header
                                        className="flex h-10 cursor-grab touch-none select-none items-center gap-2.5 border-b border-foreground/10 px-4 text-sm font-semibold active:cursor-grabbing"
                                        onPointerDown={(e) => { const s = spot(e); e.currentTarget.setPointerCapture(e.pointerId); drag.current = { id: p.id, dx: s.x - p.x, dy: s.y - p.y }; }}
                                        onPointerMove={(e) => { const d = drag.current; if (d?.id !== p.id) return; const s = spot(e); setPieces((all) => all.map((x) => (x.id === p.id ? { ...x, ...inside(s.x - d.dx, s.y - d.dy) } : x))); }}
                                        onPointerUp={() => (drag.current = null)} onPointerCancel={() => (drag.current = null)}
                                    >
                                        <i className="h-2 w-2 rounded-full" style={{ background: v.dot ?? "linear-gradient(90deg,#60a5fa,#a855f7)" }} /> {v.kind}
                                    </header>
                                    <p className="px-4 py-3 text-[12px] leading-[1.5] md:text-[13px]"><Typed text={v.text} /></p>
                                    {pieces.length < MOST && <button type="button" {...handle(p.id)} aria-label={`Write another piece from ${v.kind}`} className="grab right-[-22px]"><i className="handle handle-out" /></button>}
                                </motion.article>
                            );
                        })}
                    </AnimatePresence>
                    {pieces.length > 0 && (
                        <button type="button" onClick={() => setPieces([])} className="glass absolute bottom-4 right-4 flex items-center gap-2 rounded-full px-4 py-2.5 text-sm"><RotateCcw className="h-3.5 w-3.5" /> Clear</button>
                    )}
                </div>
            </div>
        </section>
    );
}
