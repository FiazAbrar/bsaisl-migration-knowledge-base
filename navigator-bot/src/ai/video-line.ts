/**
 * The one video an answer may end with. The model ends the sentence that tells somebody's story with the note's id,
 * "[PN0123]" (people-like-you.ts), and code writes the link to that minute, only for a note it was shown in this
 * answer and whose video may be sent. It never writes a link itself, and no id or mark reaches the person.
 */
import type { PersonNote } from "../kb/people.ts";

const NOTE_ID = /PN\d{4,5}/g;
// "(video, worker)", "(video, 2022)", the older "(YouTube video)", and note or fact ids in brackets.
const MARK =
  /\s*\((?:YouTube |ইউটিউব )?(?:[Vv]ideo|ভিডিও)(?:,[^)\n]*)?\)|\s*\[[A-Z]{1,3}\d{3,5}(?:\s*[,;]\s*[A-Z]{1,3}\d{3,5})*\]|\s*\(?\bPN\d{4,5}\b\)?/gu;
// A video line or a link to YouTube the model wrote or copied from an earlier answer.
const OWN_LINE = /^.*🎥.*$/gmu;
const OWN_LINK = /\s*<?https?:\/\/(?:[\w-]+\.)*(?:youtube\.com|youtu\.be)\/[^\s)>\]]*>?/giu;
const SOURCE_LINE = /^[ \t]*\**[ \t]*(?:সূত্র|Source)[ \t]*:/mu;

const LABEL = { bn: "নিজে শুনুন", en: "Hear it yourself" };

/** The reply without ids and marks, and with the link to the first story it tells, above the source line. */
export function withVideo(text: string, shown: readonly PersonNote[], lang: "en" | "bn" = "bn"): string {
  const link = [...text.matchAll(NOTE_ID)]
    .map(([id]) => shown.find((n) => n.id === id)?.link)
    .find((l) => l !== undefined);
  const clean = text
    .replace(OWN_LINE, "")
    .replace(OWN_LINK, "")
    .replace(MARK, "")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
  if (!link) return clean;
  const line = `🎥 ${LABEL[lang]}: ${link}`;
  const source = clean.search(SOURCE_LINE);
  return source < 0
    ? `${clean}\n\n${line}`
    : `${clean.slice(0, source).trimEnd()}\n\n${line}\n\n${clean.slice(source)}`;
}
