import { motion, useScroll, useTransform } from "framer-motion";
import { useId, useRef } from "react";

/** The wire of the canvas, tying one part of the page to the next. It is drawn as you scroll. */
export default function Thread({ turn = 1 }: { turn?: 1 | -1 }) {
    const box = useRef<HTMLDivElement>(null);
    const id = useId();
    const { scrollYProgress } = useScroll({ target: box, offset: ["start 0.92", "end 0.55"] });
    const drawn = useTransform(scrollYProgress, [0, 1], [0, 1]);
    const arrived = useTransform(scrollYProgress, [0.86, 1], [0, 1]);
    const path = `M100 14 C100 130 ${100 + 78 * turn} 110 100 170 S100 240 100 306`;
    return (
        <div ref={box} aria-hidden className="relative mx-auto h-[320px] w-[200px]">
            <svg viewBox="0 0 200 320" fill="none" className="absolute inset-0 h-full w-full text-foreground/45">
                <mask id={id}><motion.path d={path} stroke="#fff" strokeWidth="6" style={{ pathLength: drawn }} /></mask>
                <path d={path} stroke="currentColor" strokeWidth="1.25" strokeDasharray="5" className="wire" mask={`url(#${id})`} />
            </svg>
            <i className="handle handle-out left-1/2 top-0 -translate-x-1/2 rotate-90" />
            <motion.i style={{ opacity: arrived, scale: arrived, x: "-50%", rotate: 90 }} className="handle handle-in bottom-0 left-1/2" />
        </div>
    );
}
