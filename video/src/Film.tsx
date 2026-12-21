import {
  CircleHelp, Copy, Download, Ellipsis, FileText, FolderKanban, GitBranch, HeartPulse, House, Image as ImageIcon, LayoutDashboard, MessageCircleQuestionMark, Minus, Maximize,
  PanelLeft, Pencil, Plus, RefreshCw, Send, Settings, ShieldCheck, Sparkles, Sun, X, ChevronDown, Check,
} from "lucide-react";
import type { CSSProperties, ReactNode } from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import { ANSWER, CODE, length, PIECES, type Block } from "./content";
import { APP, between, camera, CARDS, clamp, DIALOG, DRAGS, ease, END, lerp, mouse, placeOf, REPO, T, toScreen, view, type Card, type Point } from "./timeline";

const LOGO = [
  "M0 200L115.47 0L86 150.35Z", "M205 0L89.53 200L119 49.65Z",
  "M345.12 177.9L334.71 164.7Q330.43 166.56 324.39 167.77Q318.35 168.97 311.28 168.97Q291.95 168.97 278 160.05Q264.06 151.13 256.53 135.51Q249 119.89 249 100.19Q249 80.66 256.16 65.05Q263.32 49.43 277.35 40.23Q291.39 31.03 311.28 31.03Q331.55 31.03 345.49 40.23Q359.43 49.43 366.59 65.05Q373.75 80.66 373.75 100.19Q373.75 118.41 367.43 132.81Q361.11 147.22 349.39 156.52L366.5 177.9ZM311.28 147.97Q314.44 147.97 316.86 147.59Q319.28 147.22 321.14 146.48L302.73 123.43L323.92 123.43L335.08 138.11Q341.77 132.16 345.3 122.77Q348.84 113.39 348.84 100.19Q348.84 87.17 344.84 76.3Q340.84 65.42 332.57 58.73Q324.3 52.03 311.28 52.03Q298.45 52.03 290.18 58.73Q281.91 65.42 277.91 76.3Q273.91 87.17 273.91 100.19Q273.91 113.01 278 123.89Q282.09 134.77 290.37 141.37Q298.64 147.97 311.28 147.97ZM396.25 193.89L396.25 175.48L408.89 175.48Q413.72 175.48 416.05 173.99Q418.37 172.51 419.67 168.97L422.46 162.1L415.58 162.1L380.07 66.72L404.8 66.72L429.71 139.79L453.51 66.72L478.23 66.72L439.38 176.41Q436.03 185.71 429.99 189.8Q423.95 193.89 413.16 193.89ZM513.37 166Q502.59 166 496.08 160.42Q489.57 154.85 489.57 142.57L489.57 34L513.37 34L513.37 140.16Q513.37 143.88 515.32 145.74Q517.28 147.59 520.81 147.59L528.06 147.59L528.06 166Z",
  "M582.35 168.23Q567.66 168.23 556.6 161.82Q545.54 155.4 539.49 143.69Q533.45 131.98 533.45 116.36Q533.45 100.56 539.49 88.94Q545.54 77.32 556.6 70.9Q567.66 64.49 582.35 64.49Q597.03 64.49 608 70.9Q618.97 77.32 625.01 88.94Q631.06 100.56 631.06 116.36Q631.06 131.98 625.01 143.69Q618.97 155.4 608 161.82Q597.03 168.23 582.35 168.23ZM582.35 148.9Q593.87 148.9 600.1 140.34Q606.33 131.79 606.33 116.36Q606.33 101.12 600.1 92.47Q593.87 83.83 582.35 83.83Q570.82 83.83 564.5 92.47Q558.18 101.12 558.18 116.36Q558.18 131.79 564.5 140.34Q570.82 148.9 582.35 148.9ZM686.09 168.23Q671.03 168.23 661.08 163.95Q651.14 159.68 645.93 152.06Q640.72 144.43 639.98 134.77L664.34 133.65Q665.64 141.46 670.66 145.74Q675.68 150.01 686.27 150.01Q694.64 150.01 699.01 147.32Q703.38 144.62 703.38 138.86Q703.38 135.51 701.8 133.28Q700.22 131.05 695.66 129.37Q691.11 127.7 682.37 126.03Q667.31 123.43 658.76 119.61Q650.21 115.8 646.77 110.04Q643.33 104.28 643.33 95.72Q643.33 81.78 654.02 73.14Q664.71 64.49 685.34 64.49Q699.66 64.49 708.86 69.05Q718.06 73.6 722.81 81.13Q727.55 88.66 728.29 97.95L704.12 99.07Q703.94 94.42 701.89 90.7Q699.85 86.99 695.75 84.85Q691.66 82.71 684.97 82.71Q676.61 82.71 672.24 86.06Q667.87 89.4 667.87 94.98Q667.87 98.88 669.63 101.49Q671.4 104.09 675.68 105.67Q679.95 107.25 687.39 108.55Q702.63 110.78 711.56 114.69Q720.48 118.59 724.29 124.45Q728.1 130.3 728.1 138.48Q728.1 152.8 716.67 160.52Q705.24 168.23 686.09 168.23Z",
];
const at = (x: number, y: number, w?: number, h?: number): CSSProperties => ({ position: "absolute", left: x, top: y, width: w, height: h });
const typed = (s: string, t: number, [a, b]: readonly [number, number]) => s.slice(0, Math.round(s.length * clamp((t - a) / (b - a))));
const Caret = ({ t }: { t: number }) => <span className="caret" style={{ opacity: t % 1 < 0.55 ? 1 : 0 }} />;

function Sidebar({ project, left }: { project: boolean; left: number }) {
  const links: [string, typeof House][] = [["Home", House], ["Projects", FolderKanban], ["Repo health", HeartPulse], ["Full version", Sparkles], ["Settings", Settings]];
  return (
    <div className="side">
      <svg viewBox="0 0 728.29 200" fill="currentColor" style={{ ...at(16, 16), width: 102, height: 28 }}>{LOGO.map((d) => <path key={d} d={d} />)}</svg>
      <p className="muted" style={{ ...at(16, 51), fontSize: 12, lineHeight: "16px" }}>welcome to Qylos AI</p>
      <div style={{ ...at(0, 92), right: 0 }}>
        <p className="muted" style={{ fontSize: 12, fontWeight: 600, padding: "0 16px", lineHeight: "16px", marginBottom: 8 }}>Navigation</p>
        {links.map(([label, Icon]) => <a key={label} className={(label === "Projects") === project && (project || label === "Home") && (label === "Home" || label === "Projects") ? "on" : ""}><Icon /> {label}</a>)}
      </div>
      <p style={at(20, 690)}><b style={{ fontWeight: 600 }}>{left}</b> <span className="muted">included pieces left</span></p>
      <div className="row" style={{ ...at(16, 728), gap: 12 }}>
        <span style={{ width: 44, height: 44, borderRadius: 99, background: "linear-gradient(140deg,#525252,#262626)", display: "grid", placeItems: "center", fontWeight: 600, fontSize: 16 }}>M</span>
        <div><p className="muted">Logged in as</p><p style={{ fontSize: 18, fontWeight: 600, lineHeight: "26px" }}>Maya Developer</p></div>
      </div>
    </div>
  );
}
const TopBar = () => <><PanelLeft style={at(274, 22)} /><span className="btn out" style={{ ...at(1226, 12, 42, 36), padding: 0 }}><Sun /></span></>;

function Home({ t }: { t: number }) {
  const url = typed("github.com/maya/pocket-notes", t, T.type);
  const reading = t > T.importClick;
  return (
    <>
      <h1 style={{ ...at(288, 84), fontSize: 30, lineHeight: "36px", fontWeight: 700 }}>Good to see you, Maya 👋</h1>
      <div className="box" style={at(288, 152, 636, 700)}>
        <div style={{ padding: 20 }}>
          <h2 style={{ fontSize: 20, lineHeight: "28px", fontWeight: 600 }}>Import a repository</h2>
          <p className="muted" style={{ marginTop: 4, lineHeight: "16px" }}>Paste a link to any public repository</p>
          <div className="row" style={{ marginTop: 13, gap: 8 }}>
            <div className={`field ${t > 1.4 && !reading ? "on" : ""}`} style={{ flex: 1, opacity: reading ? 0.6 : 1 }}>
              {url ? <span>{url}</span> : <span className="muted">github.com/owner/name</span>}{t > 1.4 && !reading && <Caret t={url.length < 28 ? 0 : t} />}
            </div>
            <span className="btn" style={{ opacity: url.length < 4 || reading ? 0.5 : 1 }}>{reading ? "Reading code…" : "Import"}</span>
          </div>
        </div>
        <div style={{ borderTop: "1px solid var(--line)", padding: 20 }}>
          <div className="field muted">Search maya&apos;s repositories</div>
          <div style={{ marginTop: 12, border: "1px solid var(--line)", borderRadius: 8 }}>
            {[["maya/pocket-notes", "JavaScript, updated 2 hours ago"], ["maya/portfolio", "TypeScript, updated 5 days ago"], ["maya/weather-cli", "Go, updated 3 weeks ago"], ["maya/dotfiles", "Shell, updated 2 months ago"]].map(([n, d], i) => (
              <div key={n} className="row" style={{ gap: 16, padding: 16, borderTop: i ? "1px solid var(--line)" : 0 }}>
                <GitBranch className="muted" style={{ width: 20, height: 20 }} />
                <div style={{ flex: 1 }}><p style={{ fontSize: 16, lineHeight: "24px", fontWeight: 500 }}>{n}</p><p className="muted">{d}</p></div>
                <span className="btn sm" style={{ background: "#262626", color: "var(--fg)" }}>Import</span>
              </div>
            ))}
          </div>
        </div>
      </div>
      <div className="box" style={{ ...at(948, 152, 300, 108), padding: 20 }}>
        <p style={{ fontSize: 18, lineHeight: "28px", fontWeight: 600 }}>288 included pieces left</p>
        <div style={{ height: 8, borderRadius: 9, background: "#262626", marginTop: 14 }}><div style={{ width: "96%", height: 8, borderRadius: 9, background: "var(--primary)" }} /></div>
      </div>
      <div className="box" style={{ ...at(948, 284, 300, 136), padding: "14px 20px" }}>
        {[["Projects", 3], ["Pieces on your canvases", 24], ["Written this month", 9]].map(([k, v], i) => <div key={k} className="row" style={{ height: 36, justifyContent: "space-between", borderTop: i ? "1px solid var(--line)" : 0 }}><span className="muted">{k}</span><b style={{ fontWeight: 600 }}>{v}</b></div>)}
      </div>
      <div className="box" style={{ ...at(948, 444, 300, 240), padding: 20 }}>
        <h2 style={{ fontSize: 18, lineHeight: "28px", fontWeight: 600, marginBottom: 12 }}>Recent</h2>
        {[["Wrote LinkedIn for maya/portfolio", "2 days ago"], ["Wrote README for maya/portfolio", "2 days ago"], ["Imported maya/portfolio", "2 days ago"]].map(([a, b]) => <div key={a} style={{ marginBottom: 12 }}><p>{a}</p><p className="muted">{b}</p></div>)}
      </div>
    </>
  );
}

const inline = (s: string) => s.split(/(`[^`]*`?)/).map((p, i) => (p.startsWith("`") ? <code key={i}>{p.replace(/`/g, "")}</code> : p));
/** The first `n` characters of a text, laid out like the app lays out Markdown */
function Words({ blocks, n }: { blocks: Block[]; n: number }) {
  let left = n;
  return (
    <div className="text">
      {blocks.map(([tag, s], i) => {
        const part = s.slice(0, Math.max(0, left));
        left -= s.length;
        if (!part) return null;
        if (tag === "h1") return <h1 key={i}>{part}</h1>;
        if (tag === "h2") return <h2 key={i} style={i ? {} : { marginTop: 0 }}>{part}</h2>;
        if (tag === "code") return <pre key={i}>{part}</pre>;
        if (tag === "p") return <p key={i}>{inline(part)}</p>;
        return <div key={i} className={tag === "li" ? "li" : "li task"}>{inline(part)}</div>;
      })}
    </div>
  );
}

function RepoCard({ t }: { t: number }) {
  const open = between(t, T.secrets[0], T.secrets[1], 0.25);
  const line = (Icon: typeof FileText, s: string) => <p className="row muted" style={{ gap: 6, marginBottom: 8 }}><Icon style={{ width: 14, height: 14 }} /><span style={{ borderBottom: "1px dotted currentColor", lineHeight: "18px", color: s.includes("secrets") ? `color-mix(in srgb, #fafafa ${open * 100}%, #a1a1a1)` : undefined }}>{s}</span></p>;
  return (
    <div className="node" style={{ left: 0, top: 0, width: REPO.w, padding: 19, background: "rgba(23,23,23,.86)", borderColor: "rgba(255,255,255,.15)" }}>
      <p className="muted">maya</p>
      <h2 className="mono" style={{ fontSize: 24, lineHeight: "30px", fontWeight: 400 }}>pocket-notes</h2>
      <p className="muted" style={{ margin: "8px 0 16px" }}>Notes from the terminal, saved as Markdown</p>
      {line(FileText, "14 files read")}
      {line(ShieldCheck, "3 secrets kept from the AI")}
      <div style={{ height: open * 104, opacity: open, overflow: "hidden", fontSize: 12, lineHeight: "18px" }} className="muted">
        <p>1 key or password hidden inside code.</p><p style={{ margin: "4px 0" }}>Never opened:</p><p className="mono" style={{ color: "#fafafa" }}>.env</p><p className="mono" style={{ color: "#fafafa" }}>certs/server.key</p>
      </div>
      {line(HeartPulse, "Health 82 of 100")}
      <span className="btn sm" style={{ width: "100%", marginTop: 8 }}>Write something</span>
      <div className="row" style={{ gap: 8, marginTop: 8 }}>
        <span className="btn sm out" style={{ flex: 1 }}><MessageCircleQuestionMark /> Ask</span><span className="btn sm out" style={{ flex: 1 }}><ImageIcon /> Code image</span>
      </div>
      <i className="handle out" style={{ top: REPO.h / 2 }} />
    </div>
  );
}
function PieceCard({ card, t }: { card: Card; t: number }) {
  const { blocks, title, dot } = PIECES[card.id];
  const p = placeOf(card, t);
  const all = length(PIECES[card.id]);
  const writing = t < card.done;
  const n = Math.round(all * clamp((t - card.born - 0.45) / (card.done - card.born - 0.45)));
  const show = ease(t, card.born, card.born + 0.35);
  // The app keeps the newest words in view, then goes back to the top.
  const over = { readme: 118, devto: 40, launch: 66 }[card.id] ?? 0;
  const scroll = over * ease(t, lerp(card.born, card.done, 0.68), card.done - 0.1) * (1 - ease(t, card.done, card.done + 0.5));
  return (
    <div className="node" style={{ left: p.x, top: p.y, width: card.w, height: card.h, opacity: show, transform: `scale(${lerp(0.96, 1, show)})` }}>
      <i className="handle in" /><i className="handle out" />
      <header><i className="dot" style={{ background: dot, boxShadow: `0 0 10px ${card.id === "linkedin" ? "rgba(37,99,235,.5)" : card.id === "x" ? "rgba(255,255,255,.5)" : "rgba(168,85,247,.5)"}` }} />{title}
        <span className="tools">{writing ? "Writing…" : <><Pencil /><Copy /><Ellipsis /></>}</span>
      </header>
      <div style={{ position: "absolute", inset: "56px 0 0", overflow: "hidden", padding: 20 }}>
        <div style={{ transform: `translateY(${-scroll}px)` }}>{n ? <Words blocks={blocks} n={n} /> : <p className="muted">Reading your code…</p>}</div>
        {card.id === "x" && !writing && <p className="muted" style={{ ...at(20, 152), fontSize: 12 }}>172 of 280</p>}
      </div>
    </div>
  );
}
const curve = (a: Point, b: Point) => { const c = Math.max(40, Math.abs(b.x - a.x) * 0.5); return `M${a.x} ${a.y} C${a.x + c} ${a.y} ${b.x - c} ${b.y} ${b.x} ${b.y}`; };

function Canvas({ t }: { t: number }) {
  const v = view(t);
  const o = toScreen({ x: 0, y: 0 }, t);
  const cards = CARDS.filter((c) => t >= c.born);
  const drag = DRAGS.find((d) => t >= d.start && t < d.drop + 0.06);
  const m = mouse(t);
  return (
    <>
      <div style={{ ...at(256, 60, 1024, 740), borderTop: "1px solid var(--line)", overflow: "hidden", backgroundImage: `radial-gradient(circle, #4a4a4a ${Math.max(0.6, v.z * 0.8)}px, transparent ${Math.max(0.9, v.z * 0.8 + 0.3)}px)`, backgroundSize: `${20 * v.z}px ${20 * v.z}px`, backgroundPosition: `${o.x - 256}px ${o.y - 60}px` }}>
        <div style={{ position: "absolute", left: o.x - 256, top: o.y - 61, transform: `scale(${v.z})`, transformOrigin: "0 0" }}>
          <svg style={{ position: "absolute", overflow: "visible", width: 1, height: 1 }} fill="none" stroke="#b1b1b7" strokeWidth={1.2} strokeDasharray="5">
            {cards.map((c) => {
              const to = placeOf(c, t);
              const parent = CARDS.find((x) => x.id === c.parent);
              const from = parent ? placeOf(parent, t) : { x: 0, y: 0 };
              return <path key={c.id} opacity={ease(t, c.born, c.born + 0.3)} strokeDashoffset={-t * 20} d={curve({ x: from.x + (parent?.w ?? REPO.w) + 8, y: from.y + (parent?.h ?? REPO.h) / 2 }, { x: to.x - 8, y: to.y + c.h / 2 })} />;
            })}
            {drag && <path strokeDasharray="none" d={curve({ x: drag.from.x + 8, y: drag.from.y }, { x: v.x + (m.x - 768) / v.z, y: v.y + (m.y - 430) / v.z })} />}
          </svg>
          <RepoCard t={t} />
          {cards.map((c) => <PieceCard key={c.id} card={c} t={t} />)}
        </div>
      </div>
      <div className="row" style={{ position: "absolute", right: 15, top: 78, gap: 8 }}>
        <span className="panel"><CircleHelp /> Tour</span><span className="panel"><RefreshCw /> Update from GitHub</span><span className="panel"><LayoutDashboard /> Tidy up</span><span className="panel"><MessageCircleQuestionMark /> Ask</span>
        <span className="panel" style={{ background: "var(--primary)", color: "#171717", border: 0, padding: "9px 16px" }}><Plus /> Write</span>
      </div>
      <div className="row" style={{ ...at(273, 754), gap: 4 }}>{[Plus, Minus, Maximize].map((I, i) => <span key={i} style={{ width: 30, height: 30, borderRadius: 99, background: "#2a2a2a", display: "grid", placeItems: "center" }}><I style={{ width: 13, height: 13 }} /></span>)}</div>
    </>
  );
}

function WriteDialog({ t }: { t: number }) {
  const d = DRAGS.find((x) => t >= x.dialog[0] && t < x.dialog[1] + 0.05);
  if (!d) return null;
  const s = between(t, d.dialog[0], d.dialog[1] + 0.05, 0.16);
  const pick = d.pick === "X" && t < 16.27 ? "LinkedIn" : d.pick;
  const hint: Record<string, string> = { README: "Setup, usage and structure, from your real commands.", LinkedIn: "The problem, the build, one decision worth reading.", X: "One idea, always within 280 characters." };
  const kinds: [string, string][] = [["README", PIECES.readme.dot], ["LinkedIn", "#2563eb"], ["X", "#fff"], ["Dev.to", PIECES.readme.dot], ["Reddit", "#f97316"], ["Medium", PIECES.readme.dot], ["Launch kit", PIECES.readme.dot], ["Changelog", PIECES.readme.dot], ["Custom", PIECES.readme.dot]];
  return (
    <Over s={s}>
      <div className="dialog" style={{ ...at(DIALOG.x, DIALOG.y, DIALOG.w, DIALOG.h), transform: `scale(${lerp(0.96, 1, s)})` }}>
        <X style={{ position: "absolute", right: 16, top: 16 }} className="muted" />
        <h2 style={{ fontSize: 18, lineHeight: "18px", fontWeight: 600, marginBottom: 8 }}>Branch from {d.options}</h2><p className="muted">{hint[pick]}</p>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: 8, marginTop: 20 }}>{kinds.map(([k, c]) => <span key={k} className={`opt ${k === pick ? "on" : ""}`}><i className="dot" style={{ background: c }} />{k}</span>)}</div>
        <p style={{ fontWeight: 500, margin: "20px 0 8px" }}>Anything to focus on? (optional)</p>
        <div className="field muted" style={{ height: 96, alignItems: "flex-start", paddingTop: 8 }}>Talk about the caching, skip the setup</div>
        <span className="btn" style={{ position: "absolute", right: 24, bottom: 24 }}>Write</span>
      </div>
    </Over>
  );
}
const Over = ({ s, children }: { s: number; children: ReactNode }) => <div style={{ position: "absolute", inset: 0, opacity: s }}><div className="shade" />{children}</div>;

function Ask({ t }: { t: number }) {
  const s = Math.min(ease(t, T.ask[0], T.ask[0] + 0.45), 1 - ease(t, T.ask[1], T.ask[1] + 0.35));
  if (s <= 0) return null;
  const question = "How is a note saved?";
  const sent = t > T.answer[0] - 0.1;
  const total = ANSWER.reduce((n, [, x]) => n + x.length, 0);
  const n = Math.round(total * clamp((t - T.answer[0] - 0.3) / (T.answer[1] - T.answer[0] - 0.3)));
  const q = typed(question, t, T.question);
  return (
    <>
      <div className="shade" style={{ opacity: s }} />
      <div style={{ ...at(768, 0, 512, 800), background: "var(--bg)", borderLeft: "1px solid var(--line)", transform: `translateX(${(1 - s) * 512}px)` }}>
        <X style={at(475, 23)} className="muted" />
        <div style={{ padding: 16, borderBottom: "1px solid var(--line)" }}><h2 style={{ fontSize: 16, lineHeight: "24px", fontWeight: 600, marginBottom: 6 }}>Ask about pocket-notes</h2><p className="muted">Answers come only from the code Qylos read.</p></div>
        <div style={{ padding: 16 }}>
          {!sent ? ["What does this project do, step by step?", "Where should a new developer start reading?", "Which settings does it need to run?"].map((x) => <span key={x} className="btn out" style={{ width: "100%", justifyContent: "flex-start", height: 42, marginBottom: 8 }}>{x}</span>) : (
            <><h3 style={{ fontSize: 16, lineHeight: "24px", fontWeight: 600, marginBottom: 12 }}>{question}</h3>{n ? <Words blocks={ANSWER} n={n} /> : <p className="muted">Reading your code…</p>}</>
          )}
        </div>
        <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, borderTop: "1px solid var(--line)", padding: 16 }}>
          <div className={`field ${t > T.question[0] && !sent ? "on" : ""}`} style={{ height: 64, alignItems: "flex-start", paddingTop: 8 }}>{!sent && q ? <span>{q}<Caret t={t} /></span> : <span className="muted">How does sign-in work?</span>}</div>
          <div style={{ display: "flex", justifyContent: "flex-end", marginTop: 12 }}><span className="btn sm" style={{ opacity: !sent && q.length > 3 ? 1 : 0.5 }}><Send /> Ask</span></div>
        </div>
      </div>
    </>
  );
}

function CodeImage({ t }: { t: number }) {
  const s = between(t, T.image[0], T.image[1], 0.2);
  if (s <= 0) return null;
  const numbers = t > T.numbers;
  const code = (small: boolean) => CODE.map((l, i) => <div key={i} style={{ whiteSpace: "pre" }}>{(small || numbers) && <span style={{ color: "#636e7b", marginRight: small ? 12 : 10 }}>{String(i + 8).padStart(2)}</span>}{l.map(([c, x], j) => <span key={j} className={small ? "" : c}>{x}</span>)}</div>);
  const pick = (label: string, value: string) => <div style={{ flex: 1 }}><p style={{ fontWeight: 500, marginBottom: 8, lineHeight: "14px" }}>{label}</p><div className="field" style={{ justifyContent: "space-between" }}>{value}<ChevronDown /></div></div>;
  const tick = (label: string, on: boolean) => <span className="row" style={{ gap: 8 }}><i style={{ width: 16, height: 16, borderRadius: 3, display: "grid", placeItems: "center", background: on ? "var(--primary)" : "#333", color: "#171717" }}>{on && <Check style={{ width: 12, height: 12 }} strokeWidth={3} />}</i>{label}</span>;
  return (
    <Over s={s}>
      <div className="dialog" style={{ ...at(128, 152, 1024, 496), transform: `scale(${lerp(0.97, 1, s)})` }}>
        <X style={{ position: "absolute", right: 16, top: 16 }} className="muted" />
        <h2 style={{ fontSize: 18, lineHeight: "18px", fontWeight: 600, marginBottom: 8 }}>Code image</h2><p className="muted">A picture of your code for a post. Free, and hidden secrets stay hidden.</p>
        <div style={at(24, 86, 475)}>
          <p style={{ fontWeight: 500, marginBottom: 8, lineHeight: "14px" }}>File</p><div className="field" style={{ justifyContent: "space-between" }}>src/store.js<ChevronDown /></div>
          <div className="row" style={{ gap: 8, margin: "16px 0", fontWeight: 500 }}>Lines <span className="field" style={{ width: 80 }}>8</span> to <span className="field" style={{ width: 80 }}>13</span></div>
          <div className="mono" style={{ background: "#22272e", color: "#adbac7", border: "1px solid var(--line)", borderRadius: 8, height: 254, padding: "8px 0", fontSize: 12, overflow: "hidden" }}>
            {["import { homedir } from \"node:os\";", "import { join } from \"node:path\";", "", "// One file per day. Any editor can open it."].map((l, i) => <div key={i} style={{ whiteSpace: "pre", padding: "0 12px" }}><span style={{ color: "#636e7b", marginRight: 12 }}> {i + 4}</span>{l}</div>)}
            <div style={{ background: "rgba(168,85,247,.25)", padding: "0 12px" }}>{code(true)}</div>
            <div style={{ padding: "0 12px" }}><span style={{ color: "#636e7b" }}>14</span></div>
          </div>
        </div>
        <div style={at(523, 86, 475)}>
          <div style={{ height: 224, border: "1px solid var(--line)", borderRadius: 8, background: "rgba(38,38,38,.4)", padding: 12, display: "grid" }}>
            <div style={{ background: "linear-gradient(135deg,#60a5fa,#a855f7)", display: "grid", placeItems: "center" }}>
              <div className="mono" style={{ background: "#22272e", color: "#adbac7", borderRadius: 6, padding: "12px 16px", fontSize: 10.2, lineHeight: "18px", boxShadow: "0 10px 26px rgba(0,0,0,.35)" }}><p style={{ color: "#636e7b", marginBottom: 4 }}>src/store.js</p>{code(false)}</div>
            </div>
          </div>
          <div style={{ display: "flex", gap: 12, marginTop: 16 }}>{pick("Background", "Violet")}{pick("Code", "Dark")}</div>
          <div className="row" style={{ gap: 24, margin: "14px 0" }}>{tick("File name", true)}{tick("Line numbers", numbers)}</div>
          <div className="row" style={{ gap: 8 }}><span className="btn"><Download /> Download</span><span className="btn out"><Copy /> Copy image</span></div>
        </div>
      </div>
    </Over>
  );
}

export function Film() {
  const t = useCurrentFrame() / useVideoConfig().fps;
  const { width, height } = useVideoConfig();
  const c = camera(t, width / height);
  const scale = width / c.w;
  const m = mouse(t);
  const canvas = ease(t, T.canvas - 0.12, T.canvas + 0.2);
  const press = m.click >= 0 ? 1 - 0.16 * Math.sin(Math.min(1, m.click * 1.6) * Math.PI) : 1;
  const left = 288 - CARDS.filter((x) => t >= x.born).length - (t > T.answer[0] ? 1 : 0);
  // The end melts into the first picture, so the film can repeat without a jump.
  const out = Math.max(1 - ease(t, 0, 0.35), ease(t, END - 0.45, END - 0.02));
  return (
    <AbsoluteFill style={{ background: "#0a0a0a", overflow: "hidden" }}>
      <div style={{ position: "absolute", transformOrigin: "0 0", transform: `translate(${width / 2 - c.x * scale}px, ${height / 2 - c.y * scale}px) scale(${scale})` }}>
        <div className="app">
          <Sidebar project={t > T.canvas} left={left} />
          <TopBar />
          {canvas < 1 && <div style={{ opacity: 1 - canvas }}><Home t={t} /></div>}
          {canvas > 0 && <div style={{ opacity: canvas }}><Canvas t={t} /></div>}
          <WriteDialog t={t} /><CodeImage t={t} /><Ask t={t} />
          {m.click >= 0 && <i style={{ position: "absolute", left: m.x - 22, top: m.y - 22, width: 44, height: 44, borderRadius: 99, border: "1.5px solid #fff", opacity: (1 - m.click) * 0.55, transform: `scale(${0.25 + m.click * 0.75})` }} />}
          <svg viewBox="0 0 24 24" style={{ position: "absolute", left: m.x - 5, top: m.y - 3, width: 26, height: 26, transform: `scale(${press})`, transformOrigin: "5px 3px", filter: "drop-shadow(0 2px 4px rgba(0,0,0,.5))" }}>
            <path d="M5 3l14.2 8.3-6.3 1.5-3.3 5.7z" fill="#0a0a0a" stroke="#fff" strokeWidth="1.5" strokeLinejoin="round" />
          </svg>
        </div>
      </div>
      <AbsoluteFill style={{ background: "#0a0a0a", opacity: out }} />
    </AbsoluteFill>
  );
}
