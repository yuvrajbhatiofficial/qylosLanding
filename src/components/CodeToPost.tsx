import { motion } from "framer-motion";
import { FileText, Heart, MessageCircle, Repeat2, Send } from "lucide-react";
import { useEffect, useRef, useState, type KeyboardEvent } from "react";
import { VOICES, type Voice } from "@/lib/samples";

const CODE = `export async function find(word) {
  const notes = await list();
  return notes.filter((note) =>
    note.text.includes(word));
}`;

function Post({ v }: { v: Voice }) {
    if (v.look === "social") return (
        <>
            <div className="flex items-center gap-3">
                <span aria-hidden className="grid h-11 w-11 place-items-center rounded-full bg-foreground/10 font-semibold">M</span>
                <div className="leading-snug"><p className="font-semibold">Maya</p><p className="text-sm text-muted-foreground">{v.where}</p></div>
            </div>
            <p className="mt-5 whitespace-pre-line text-lg leading-relaxed md:text-xl md:leading-relaxed">{v.body}</p>
            <div aria-hidden className="mt-auto flex gap-8 border-t border-foreground/10 pt-5 text-muted-foreground"><Heart className="h-5 w-5" /><MessageCircle className="h-5 w-5" /><Repeat2 className="h-5 w-5" /><Send className="h-5 w-5" /></div>
        </>
    );
    return (
        <>
            <p className={`flex items-center gap-2 text-sm text-muted-foreground ${v.look === "file" ? "border-b border-foreground/10 pb-4 font-mono" : ""}`}>{v.look === "file" && <FileText className="h-4 w-4" />}{v.where}</p>
            <h3 className="mt-5 text-balance text-2xl font-bold leading-tight tracking-tight md:text-4xl md:leading-[1.12]">{v.title}</h3>
            <p className="mt-4 whitespace-pre-line text-lg leading-relaxed text-foreground/80">{v.body}</p>
            {v.code && <pre className="mt-5 overflow-x-auto rounded-xl bg-foreground/[0.07] px-4 py-3.5 font-mono text-sm">{v.code}</pre>}
        </>
    );
}

/** Code on one side, the finished post on the other. Choosing a place to post rewrites it. */
export default function CodeToPost() {
    const [on, setOn] = useState(0);
    const rail = useRef<HTMLDivElement>(null);
    useEffect(() => {
        const r = rail.current!, tab = r.children[on] as HTMLElement;
        r.scrollTo({ left: tab.offsetLeft - (r.clientWidth - tab.offsetWidth) / 2, behavior: "smooth" });
    }, [on]);
    const keys = (e: KeyboardEvent) => {
        const step = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
        if (!step) return;
        e.preventDefault();
        const next = (on + step + VOICES.length) % VOICES.length;
        setOn(next);
        (rail.current!.children[next] as HTMLElement).focus({ preventScroll: true });
    };
    const v = VOICES[on];
    return (
        <section id="posts" className="px-4 py-28 md:px-10 md:py-44">
            <div className="mx-auto max-w-[1200px]">
                <h2 className="big text-center max-md:text-[clamp(1.9rem,9.6vw,3.6rem)]"><span className="block">You write the code.</span> <span className="block">Qylos writes the post.</span></h2>
                <p className="mt-6 text-center text-lg text-muted-foreground md:text-xl">Pick where you want to share it.</p>
                <div className="mt-8 flex justify-center">
                    <div className="glass max-w-full rounded-full p-1.5" data-lens>
                        <div ref={rail} role="tablist" aria-label="Where to share" onKeyDown={keys} className="relative flex gap-0.5 overflow-x-auto rounded-full [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
                            {VOICES.map(({ kind }, i) => (
                                <button key={kind} type="button" role="tab" id={`tab-${i}`} aria-controls="post" aria-selected={i === on} tabIndex={i === on ? 0 : -1} onClick={() => setOn(i)} className={`relative shrink-0 rounded-full px-4 py-2.5 text-sm transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring md:px-5 md:text-base ${i === on ? "text-foreground" : "text-muted-foreground hover:text-foreground"}`}>
                                    {i === on && <motion.span layoutId="drop" className="glass-drop absolute inset-0 rounded-full" transition={{ type: "spring", stiffness: 380, damping: 27, mass: 0.9 }} />}
                                    <span className="relative">{kind}</span>
                                </button>
                            ))}
                        </div>
                    </div>
                </div>

                <div className="mt-12 grid items-center md:mt-16 md:grid-cols-[minmax(0,5fr)_88px_minmax(0,6fr)]">
                    <div>
                        <p className="mb-3 pl-2 text-muted-foreground">Your code</p>
                        <div className="relative rounded-3xl border border-border bg-foreground/[0.03] p-5 md:p-7">
                            <pre className="overflow-x-auto font-mono text-[12.5px] leading-[1.9] text-foreground/80 lg:text-[15px]">{CODE}</pre>
                            <i aria-hidden className="handle handle-out -bottom-[18px] left-1/2 -translate-x-1/2 rotate-90 md:-right-[7px] md:bottom-auto md:left-auto md:top-1/2 md:-translate-y-1/2 md:translate-x-0 md:rotate-0" />
                        </div>
                    </div>
                    <svg aria-hidden viewBox="0 0 88 2" className="hidden h-0.5 w-full overflow-visible text-foreground/45 md:mt-9 md:block"><path d="M10 1H78" stroke="currentColor" strokeWidth="1.25" strokeDasharray="5" className="wire" /></svg>
                    <svg aria-hidden viewBox="0 0 2 64" className="mx-auto h-16 w-0.5 overflow-visible text-foreground/45 md:hidden"><path d="M1 18V64" stroke="currentColor" strokeWidth="1.25" strokeDasharray="5" className="wire" /></svg>
                    <div>
                        <p className="mb-3 pl-2 text-muted-foreground">Your {v.kind === "Launch kit" ? "launch post" : v.look === "file" ? v.kind : `${v.kind} post`}</p>
                        <div className="glass relative rounded-3xl">
                            <i aria-hidden className="handle handle-in -left-[7px] top-1/2 hidden -translate-y-1/2 md:block" />
                            <div id="post" role="tabpanel" aria-labelledby={`tab-${on}`} className="h-[400px] p-6 md:h-[390px] md:p-8"><div key={on} className="written flex h-full flex-col"><Post v={v} /></div></div>
                        </div>
                    </div>
                </div>
            </div>
        </section>
    );
}
