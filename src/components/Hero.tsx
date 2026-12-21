import { useEffect, useRef, type ReactNode } from "react";
import { liquid } from "@/lib/liquid";
import { CODE, PROSE } from "@/lib/samples";

/** The headline with a drop of glass over it. Outside the glass there is code; through it, the post written from that code. */
export default function Hero({ children }: { children?: ReactNode }) {
    const section = useRef<HTMLElement>(null);
    const canvas = useRef<HTMLCanvasElement>(null);
    const title = useRef<HTMLHeadingElement>(null);

    useEffect(() => {
        const box = section.current!, surface = canvas.current!, h1 = title.current!;
        const still = matchMedia("(prefers-reduced-motion: reduce)").matches;

        const glass = liquid(surface, (ctx, through) => {
            const w = surface.clientWidth, h = surface.clientHeight;
            const origin = surface.getBoundingClientRect(), head = h1.getBoundingClientRect();
            const ink = getComputedStyle(document.body).color.match(/[\d.]+/g)!.slice(0, 3).join(",");
            const small = w < 768;
            const lines = through ? PROSE : CODE;
            const font = getComputedStyle(document.body).fontFamily;
            ctx.font = through ? `500 ${small ? 15 : 19}px ${font}` : `${small ? 11 : 13}px ui-monospace, "SF Mono", Menlo, Consolas, monospace`;
            ctx.textBaseline = "middle";
            ctx.fillStyle = `rgba(${ink},${through ? 0.92 : 0.26})`;
            const row = small ? 30 : 34;
            for (let y = row, i = 0; y < h; y += row, i++) {
                let x = -((i * 137) % 260);
                for (let k = i * 3; x < w; k++) {
                    const line = lines[k % lines.length].trim();
                    ctx.fillText(line, x, y);
                    x += ctx.measureText(line).width + (through ? 34 : 48);
                }
            }
            // Room for the words in the middle
            const words = h1.parentElement!.getBoundingClientRect(), cx = w / 2, cy = words.top - origin.top + words.height / 2;
            ctx.save();
            ctx.globalCompositeOperation = "destination-out";
            ctx.translate(cx, cy);
            ctx.scale(Math.max(words.width * (small ? 0.95 : 0.74), 1), Math.max(words.height * (small ? 0.95 : 0.8), 1));
            const hole = ctx.createRadialGradient(0, 0, small ? 0.62 : 0.5, 0, 0, 1);
            hole.addColorStop(0, "rgba(0,0,0,1)");
            hole.addColorStop(1, "rgba(0,0,0,0)");
            ctx.fillStyle = hole;
            ctx.fillRect(-1, -1, 2, 2);
            ctx.restore();
            // The headline letter by letter, exactly where the browser put it
            const style = getComputedStyle(h1);
            ctx.font = `${style.fontWeight} ${style.fontSize} ${style.fontFamily}`;
            ctx.textBaseline = "alphabetic";
            const top = head.top - origin.top, fade = ctx.createLinearGradient(0, top, 0, top + head.height);
            fade.addColorStop(0, `rgba(${ink},1)`);
            fade.addColorStop(1, `rgba(${ink},.6)`);
            ctx.fillStyle = fade;
            const range = document.createRange();
            const walk = document.createTreeWalker(h1, NodeFilter.SHOW_TEXT);
            const { fontBoundingBoxAscent: up, fontBoundingBoxDescent: down } = ctx.measureText("x");
            while (walk.nextNode()) {
                const text = walk.currentNode.textContent!;
                for (let i = 0; i < text.length; i++) {
                    if (!text[i].trim()) continue;
                    range.setStart(walk.currentNode, i);
                    range.setEnd(walk.currentNode, i + 1);
                    const r = range.getBoundingClientRect();
                    ctx.fillText(text[i], r.left - origin.left, r.top - origin.top + (r.height - up - down) / 2 + up);
                }
            }
        });
        if (!glass) return;

        const drops = [0, 0, 0, 0, 0, 0, 0, 0, 0];
        const speed = [0, 0, 0, 0, 0, 0];
        const target = { x: 0, y: 0, touched: -9 };
        let frame = 0, seen = true, last = performance.now(), begin = last;
        const place = () => {
            const w = surface.clientWidth, h = surface.clientHeight, r = Math.min(150, Math.max(84, w * 0.105));
            [r, r * 0.42, r * 0.26].forEach((size, i) => (drops[i * 3 + 2] = size));
            glass.paint();
            if (still) { [0.79, 0.72, 0.9, 0.86, 0.68, 0.93].forEach((v, i) => (drops[Math.floor(i / 2) * 3 + (i % 2)] = v * (i % 2 ? h : w))); glass.draw(0, drops); }
        };
        const step = (now: number) => {
            frame = 0;
            const t = (now - begin) / 1000, dt = Math.min((now - last) / 1000, 0.033);
            last = now;
            const w = surface.clientWidth, h = surface.clientHeight;
            if (t - target.touched > 2.4) {
                // On its own the drop swims around the headline
                target.x = w * (0.5 + 0.36 * Math.cos(t * 0.42 - 0.5));
                target.y = h * (0.5 + 0.27 * Math.sin(t * 0.63 + 0.35));
            }
            // Each drop is a spring; the small ones are looser, so they trail behind and melt back in
            [[70, 13], [34, 8], [20, 6.2]].forEach(([pull, drag], i) => {
                for (const axis of [0, 1]) {
                    const goal = (axis ? target.y : target.x) + (i ? drops[2] * (axis ? 0.5 : -0.62) * (i === 1 ? 1 : -1.05) : 0);
                    const s = i * 2 + axis, p = i * 3 + axis;
                    speed[s] += ((goal - drops[p]) * pull - speed[s] * drag) * dt;
                    drops[p] += speed[s] * dt;
                }
            });
            glass.draw(t, drops);
            if (seen) frame = requestAnimationFrame(step);
        };
        const move = (e: PointerEvent) => {
            const r = surface.getBoundingClientRect();
            target.x = e.clientX - r.left;
            target.y = e.clientY - r.top;
            target.touched = (performance.now() - begin) / 1000;
        };
        const w = surface.clientWidth, h = surface.clientHeight;
        [0, 3, 6].forEach((i) => { drops[i] = w * 1.12; drops[i + 1] = h * 0.7; });
        place();
        h1.dataset.glass = "";
        const eye = new IntersectionObserver(([e]) => {
            seen = e.isIntersecting;
            if (seen && !frame && !still) { last = performance.now(); frame = requestAnimationFrame(step); }
        });
        eye.observe(box);
        const size = new ResizeObserver(place);
        size.observe(surface);
        const theme = new MutationObserver(place);
        theme.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });
        if (!still) box.addEventListener("pointermove", move);
        document.fonts?.ready.then(place);
        return () => {
            cancelAnimationFrame(frame);
            [eye, size, theme].forEach((o) => o.disconnect());
            box.removeEventListener("pointermove", move);
        };
    }, []);

    return (
        <section ref={section} className="relative flex min-h-[100svh] flex-col items-center justify-center overflow-hidden px-4 pb-24 pt-28 text-center">
            <canvas ref={canvas} aria-hidden className="absolute inset-0 h-full w-full" />
            <div className="pointer-events-none relative z-10 flex flex-col items-center">
                <h1 ref={title} className="hero-title bg-gradient-to-b from-foreground to-foreground/60 bg-clip-text pb-2 text-[clamp(2.75rem,8.6vw,8rem)] font-bold leading-[1.02] tracking-[-0.035em] text-transparent">
                    Let Your Code <br /> Do the Talking.
                </h1>
                <p className="mt-6 max-w-md text-balance text-lg text-muted-foreground md:text-xl">Qylos reads your GitHub repo and writes the posts, docs and release notes.</p>
                <div className="pointer-events-auto mt-9">{children}</div>
            </div>
            <div aria-hidden className="pointer-events-none absolute inset-x-0 bottom-0 h-40 bg-gradient-to-t from-background to-transparent" />
        </section>
    );
}
