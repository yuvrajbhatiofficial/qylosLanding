// The same example project the app opens for new users (backend/src/lib/sample.js).
export type Block = ["h1" | "h2" | "p" | "li" | "code" | "task", string];
export interface Piece { title: string; dot: string; blocks: Block[] }
const violet = "linear-gradient(90deg,#60a5fa,#a855f7)";

export const PIECES: Record<string, Piece> = {
  readme: {
    title: "README", dot: violet,
    blocks: [
      ["h1", "pocket-notes"], ["p", "Take notes without leaving the terminal. Every note lands in a plain Markdown file, one file per day."],
      ["h2", "Why"], ["p", "Notes should outlive the app that wrote them. There is no database and no account: open the files in any editor, or track them with git."],
      ["h2", "Usage"], ["code", 'node src/cli.js add "Call the bank before noon"\nnode src/cli.js find bank\nnode src/cli.js list'],
      ["h2", "How it is built"], ["li", "src/cli.js reads the command and prints the result"], ["li", "src/store.js saves, lists and searches the files"],
    ],
  },
  linkedin: {
    title: "LinkedIn", dot: "#2563eb",
    blocks: [
      ["p", "My notes app has no database, and that is the feature."], ["p", "pocket-notes is a small command-line tool. You type a note, and it is added to a Markdown file named after today’s date."],
      ["p", "The decision I keep coming back to: one file per day instead of one file per note."], ["p", "What is the last tool you left without losing your data?"],
    ],
  },
  x: { title: "X", dot: "#ffffff", blocks: [["p", "Built a notes tool with no database. You type a note in the terminal, it lands in a Markdown file named after today. If I ever stop using it, the notes are still just files."]] },
  changelog: { title: "Changelog", dot: violet, blocks: [["p", "Finding notes is faster, and empty ones no longer slip in."], ["h2", "Added"], ["li", "Search across every day with find"], ["h2", "Fixed"], ["li", "Empty notes are no longer saved"]] },
  launch: { title: "Launch kit", dot: violet, blocks: [["h2", "Product Hunt"], ["p", "Notes from your terminal, saved as plain files"], ["h2", "Show HN"], ["p", "Show HN: Pocket-notes, terminal notes in Markdown"], ["task", "Record a 20-second terminal video"], ["task", "Add a licence"]] },
  devto: { title: "Dev.to", dot: violet, blocks: [["h1", "I replaced my notes app with a folder"], ["p", "Every notes app I tried ended the same way: an export button and a broken zip file. So I wrote a tool that only knows how to append a line."], ["code", 'await appendFile(join(folder, date + ".md"), line);']] },
};
export const length = (p: Piece) => p.blocks.reduce((n, [, t]) => n + t.length, 0);

export const ANSWER: Block[] = [
  ["p", "Each note is added to one Markdown file per day, so nothing needs a database."],
  ["li", "`src/cli.js` reads the command and passes the text on."], ["li", "`src/store.js` opens the file named after today and adds a line."],
  ["code", 'await appendFile(join(folder, date + ".md"), "- " + text);'],
];
export const CODE: [string, string][][] = [
  [["k", "export async function "], ["f", "add"], ["", "(text) {"]],
  [["k", "  await "], ["f", "mkdir"], ["", "(folder, { "], ["n", "recursive"], ["", ": "], ["n", "true"], ["", " });"]],
  [["k", "  const "], ["", "date = "], ["k", "new "], ["f", "Date"], ["", "()."], ["f", "toISOString"], ["", "()."], ["f", "slice"], ["", "("], ["n", "0"], ["", ", "], ["n", "10"], ["", ");"]],
  [["k", "  await "], ["f", "appendFile"], ["", "("], ["f", "join"], ["", "(folder, date + "], ["s", '".md"'], ["", "), "], ["s", '"- "'], ["", " + text);"]],
  [["k", "  return "], ["", "date;"]],
  [["", "}"]],
];
