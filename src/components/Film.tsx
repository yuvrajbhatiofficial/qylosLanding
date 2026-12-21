import { motion, useReducedMotion, useScroll, useTransform } from "framer-motion";
import { Pause, Play } from "lucide-react";
import { useEffect, useRef, useState } from "react";

/** The app at work, made with Remotion (see /video). It plays on its own while it is on screen. */
export default function Film() {
    const box = useRef<HTMLElement>(null);
    const video = useRef<HTMLVideoElement>(null);
    const paused = useRef(false); // by the visitor
    const [playing, setPlaying] = useState(false);
    const still = useReducedMotion();
    const { scrollYProgress } = useScroll({ target: box, offset: ["start end", "end end"] });
    const scale = useTransform(scrollYProgress, [0.15, 0.85], still ? [1, 1] : [0.7, 1]);
    const tilt = useTransform(scrollYProgress, [0.15, 0.85], still ? [0, 0] : [24, 0]);

    useEffect(() => {
        const v = video.current!;
        const phone = matchMedia("(max-width: 767px)");
        const choose = () => {
            const tall = phone.matches ? "-tall" : "";
            v.poster = `/film/poster${tall}.jpg`;
            v.src = `/film/qylos${tall}.mp4`;
        };
        choose();
        phone.addEventListener("change", choose);
        const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
        paused.current = calm;
        const eye = new IntersectionObserver(([e]) => {
            if (e.isIntersecting && !paused.current) v.play().catch(() => {});
            else v.pause();
        }, { threshold: 0.25 });
        eye.observe(v);
        return () => { eye.disconnect(); phone.removeEventListener("change", choose); };
    }, []);

    const toggle = () => {
        const v = video.current!;
        paused.current = !v.paused;
        if (v.paused) v.play().catch(() => {});
        else v.pause();
    };
    return (
        <section ref={box} className="relative h-[150vh] md:h-[190vh]">
            <span id="how" className="absolute bottom-[100svh]" />
            <h2 className="sr-only">Qylos at work</h2>
            <div className="sticky top-0 flex h-[100svh] items-center justify-center overflow-hidden px-3 pt-16 [perspective:1400px]">
                <motion.div style={{ scale, rotateX: tilt }} className="film glass-frame relative origin-bottom rounded-[28px] p-2 md:rounded-[36px] md:p-3">
                    <video
                        ref={video} muted loop playsInline preload="none" onPlay={() => setPlaying(true)} onPause={() => setPlaying(false)}
                        aria-label="A screen recording of Qylos: a repository is imported, its README is written, posts branch from it, a question about the code is answered and a code image is made."
                        className="block h-full w-full rounded-[20px] bg-[#0a0a0a] object-cover md:rounded-[25px]"
                    />
                    <button type="button" onClick={toggle} aria-label={playing ? "Pause the film" : "Play the film"} data-lens className="glass absolute bottom-6 right-6 grid h-12 w-12 place-items-center rounded-full text-white md:bottom-8 md:right-8">
                        {playing ? <Pause className="h-4 w-4 fill-current" /> : <Play className="h-4 w-4 translate-x-px fill-current" />}
                    </button>
                </motion.div>
            </div>
        </section>
    );
}
