/** Fixed commands, matched on the whole message (case and spaces ignored). */

export type Command = "delete" | "reset" | "start" | "help" | "memory";

const COMMANDS: Record<Command, readonly string[]> = {
  delete: ["delete my data", "forget me", "আমার তথ্য মুছে দিন", "/delete"],
  reset: ["reset", "start over", "new question", "নতুন করে শুরু", "/reset"],
  start: ["/start"],
  help: ["help", "/help", "menu", "examples", "সাহায্য", "মেনু", "উদাহরণ"],
  /** What the bot remembers about the person (src/memory/view.ts). */
  memory: [
    "my info",
    "my data",
    "my memory",
    "what do you know about me",
    "what do you remember",
    "what do you remember about me",
    "/memory",
    "amar tottho",
    "amar totho",
    "আমার তথ্য",
    "আমার তথ্য দেখান",
    "আমার তথ্য দেখুন",
    "আমার সম্পর্কে কী জানেন",
    "আমার সম্পর্কে কি জানেন",
    "আমার সম্পর্কে কী জানো",
    "আমার সম্পর্কে কি জানো",
    "কী মনে রেখেছেন",
    "কি মনে রেখেছেন",
  ],
};

const GREETINGS = new Set([
  "hi",
  "hello",
  "hey",
  "salam",
  "assalamualaikum",
  "assalamu alaikum",
  "হাই",
  "হ্যালো",
  "সালাম",
  "আসসালামু আলাইকুম",
]);

function normalise(text: string): string {
  return text
    .normalize("NFC")
    .trim()
    .toLowerCase()
    .replace(/\s+/g, " ")
    .replace(/[!.?।]+$/u, "")
    .replace(/^(\/\w+)@\w+$/, "$1"); // Telegram's "/start@NavigatorBot"
}

export function parseCommand(text: string): Command | undefined {
  const t = normalise(text);
  for (const [command, words] of Object.entries(COMMANDS) as [Command, readonly string[]][]) {
    if (words.includes(t)) return command;
  }
  return undefined;
}

export function isGreeting(text: string): boolean {
  return GREETINGS.has(normalise(text));
}

const BN_TO_EN: Record<string, string> = {
  "০": "0",
  "১": "1",
  "২": "2",
  "৩": "3",
  "৪": "4",
  "৫": "5",
  "৬": "6",
  "৭": "7",
  "৮": "8",
  "৯": "9",
};

/**
 * "remove 2", "delete no. 2", "মুছুন ২", "২ নম্বর মুছে দিন", "ভুল ২": the number of a remembered fact to remove
 * (src/memory/view.ts), or undefined. Bangla digits count.
 */
export function parseRemove(text: string): number | undefined {
  const t = normalise(text).replace(/[০-৯]/g, (d) => BN_TO_EN[d] ?? d);
  const word = "(?:remove|delete|wrong|muchun|muche dao|muche din|মুছুন|মুছে দিন|মুছে দাও|মুছো|বাদ দিন|ভুল)";
  const num = "(?:no\\.?\\s*|number\\s*|#)?(\\d{1,2})(?:\\s*(?:নম্বর|নং|no))?";
  const m = new RegExp(`^${word}\\s*${num}$`, "u").exec(t) ?? new RegExp(`^${num}\\s*${word}$`, "u").exec(t);
  const n = Number(m?.[1]);
  return Number.isInteger(n) && n > 0 ? n : undefined;
}
