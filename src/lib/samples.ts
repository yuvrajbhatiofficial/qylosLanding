// One example project, the same one the app opens for new users.
export const CODE = [
  "import { appendFile, mkdir, readdir, readFile } from \"node:fs/promises\";",
  "const folder = process.env.NOTES_DIR ?? join(homedir(), \"notes\");",
  "export async function add(text) {",
  "  await mkdir(folder, { recursive: true });",
  "  const date = new Date().toISOString().slice(0, 10);",
  "  await appendFile(join(folder, date + \".md\"), \"- \" + text);",
  "  return date; }",
  "export async function list() {",
  "  const files = (await readdir(folder)).filter((f) => f.endsWith(\".md\"));",
  "  const days = await Promise.all(files.map(read));",
  "  return days.flat(); }",
  "export async function find(word) {",
  "  return (await list()).filter((n) => n.text.includes(word)); }",
];
export const PROSE = [
  "No database. Just files.",
  "One note, one line.",
  "One file per day.",
  "Now with search.",
  "Your notes outlive the app.",
  "Show HN: Pocket-notes",
  "Fixed: empty notes.",
  "I kept losing my notes.",
  "So I wrote a small tool.",
  "Here is how it works.",
  "What would you add?",
];
const BLUE = "#2563eb", ORANGE = "#f97316";
/** `text` is the short form for small cards; `title` and `body` fill the full preview. */
export interface Voice { kind: string; dot?: string; look: "social" | "article" | "file"; where: string; text: string; title?: string; body: string; code?: string }
export const VOICES: Voice[] = [
  { kind: "LinkedIn", dot: BLUE, look: "social", where: "Developer", text: "I kept losing my own notes. So this week I added search to my notes app.", body: "I kept losing my own notes.\n\nSo this week I added search to my notes app. Type one word, and every note with that word shows up.\n\nWhat small feature saved you the most time?" },
  { kind: "X", dot: "currentColor", look: "social", where: "@maya", text: "My notes app has search now. Type one word, get every note that matches.", body: "My notes app has search now.\n\nType one word, get every note that matches." },
  { kind: "README", look: "file", where: "README.md", text: "Search your notes: type find and any word.", title: "Search your notes", body: "Type find and any word to see every note that contains it.", code: "node src/cli.js find bank" },
  { kind: "Changelog", look: "file", where: "CHANGELOG.md", text: "New: search all your notes with one word.", title: "Search is here", body: "New: find any note with one word.\n\nFixed: empty notes are no longer saved.\n\nNothing to change on your side. Update and it works." },
  { kind: "Dev.to", look: "article", where: "Posted by Maya", text: "How I added search to my notes app", title: "How I added search to my notes app", body: "I had hundreds of notes and no way to find one. Here is the short function that fixed it, and how it works." },
  { kind: "Reddit", dot: ORANGE, look: "article", where: "Posted by u/maya", text: "I added search to my notes app. What should I build next?", title: "I added search to my notes app. What should I build next?", body: "It is a small tool for the terminal. You type a word and it shows every note that matches. Honest feedback is welcome." },
  { kind: "Launch kit", look: "article", where: "Show HN", text: "Show HN: Pocket-notes, a notes app for your terminal", title: "Show HN: Pocket-notes, a notes app for your terminal", body: "Write a note, find it later with one word. Your notes stay on your computer as plain files." },
];
