import { motion, useScroll, useTransform, type MotionValue } from "framer-motion";
import { useRef } from "react";

const LINES: [string, string?][] = [
    ["NOTES_DIR=~/notes"], ["DATABASE_PASSWORD=", "correct-horse-battery"], ["API_KEY=", "not-a-real-key-of-course"], ["SESSION_SECRET=", "nice-try-though"],
];
function Value({ value, progress, from }: { value: string; progress: MotionValue<number>; from: number }) {
    const p = useTransform(progress, [from, from + 0.2], [0, 1]);
    const cover = useTransform(p, (v) => `inset(-0.14em ${(1 - v) * 100}% -0.14em 0 round 999px)`);
    const blur = useTransform(p, (v) => `blur(${v * 0.32}em)`);
    const fade = useTransform(p, [0, 1], [1, 0.55]);
    return (
        <span className="relative inline-block whitespace-nowrap">
            <motion.span style={{ filter: blur, opacity: fade }} className="inline-block">{value}</motion.span>
            <motion.span aria-hidden style={{ clipPath: cover }} className="glass absolute -left-[0.08em] -right-[0.3em] -inset-y-[0.06em] rounded-full" />
        </span>
    );
}
/** Glass slides over every secret as you scroll, like it does before the AI reads a repo. */
export default function Secrets() {
    const box = useRef<HTMLElement>(null);
    const { scrollYProgress } = useScroll({ target: box, offset: ["start start", "end end"] });
    return (
        <section ref={box} id="secrets" className="relative h-[190vh]">
            <div className="sticky top-0 mx-auto flex h-[100svh] max-w-[1400px] flex-col justify-center gap-[6svh] overflow-hidden px-5 pt-16 md:gap-[8svh] md:px-10">
                <div className="flex flex-col gap-5 md:flex-row md:items-end md:justify-between md:gap-12">
                    <h2 className="big max-w-[12ch]">Your keys stay yours.</h2>
                    <p className="max-w-sm text-lg text-muted-foreground">Qylos never opens .env or key files, and hides the secrets it finds in your code before the AI reads it. Private repos too.</p>
                </div>
                <div className="font-mono text-[clamp(0.85rem,min(3.9vw,5.6svh),2.9rem)] leading-[1.75] tracking-[-0.03em]">
                    <p className="text-muted-foreground">.env</p>
                    {LINES.map(([name, value], i) => <p key={name}>{name}{value && <Value value={value} progress={scrollYProgress} from={0.08 + i * 0.16} />}</p>)}
                </div>
            </div>
        </section>
    );
}
