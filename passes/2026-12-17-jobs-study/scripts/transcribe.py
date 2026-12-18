"""Transcribe whole Bangla videos from their sound, once each, under a hard spending limit.

  python3 transcribe.py <road> <video id> [<video id> ...]    transcribe and save to roads/<road>/transcripts/<id>.md
  python3 transcribe.py --spent                               what has been spent and what is left

Each file holds the video's details, the transcript with times and speakers, YouTube's own captions, and the
numbers that only one of the two has. A video already done is skipped and never paid for twice.
Stops before a video that could pass LIMIT_USD. Only Abrar raises the limit.
"""
import base64, csv, datetime, fcntl, glob, json, os, re, subprocess, sys, tempfile, threading, time, urllib.error, urllib.request
from concurrent.futures import ThreadPoolExecutor

LIMIT_USD = 0.00            # HARD RULE: closed. Raise it only for one run that Abrar has said yes to, with its price, then set it back to 0
PER_MINUTE = 0.004          # what we assume before knowing: nearly three times the 0.00144 measured
MODEL = "google/gemini-3.5-flash-lite"
CHUNK = 600                 # seconds: longer pieces made the model loop
PASS = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
LEDGER = os.path.join(PASS, "scripts", "spend.csv")
ENV = os.path.join(os.path.dirname(os.path.dirname(os.path.dirname(PASS))), "kb-agent", "navigator-bot", ".env")
ASK = ("Write down exactly what is said in this recording, in Bangla script, from the first second to the last. Start each "
       "turn with the time as minutes and seconds in square brackets, like [0:07] or [3:42], and the speaker (A, B, C). Write numbers as digits. Keep English and Arabic words as they are said. "
       "Don't translate, summarise, correct or skip anything. Write [unclear] where you can't make it out.")


MONEY = threading.Lock()
held = 0.0                 # set aside for videos being transcribed now


def spent():
    if not os.path.exists(LEDGER):
        return 0.0
    with open(LEDGER, newline="", encoding="utf-8") as f:
        return sum(float(r["usd"]) for r in csv.DictReader(f))


def log(video, minutes, usd, note=""):
    new = not os.path.exists(LEDGER)
    with open(LEDGER, "a", newline="", encoding="utf-8") as f:
        w = csv.writer(f)
        if new:
            w.writerow(["time", "video", "minutes", "usd", "note"])
        w.writerow([datetime.datetime.now().isoformat(timespec="seconds"), video, round(minutes, 2), round(usd, 6), note])


SLOTS = 5                  # videos fetched from YouTube at once on this computer, over every copy of this script


def run(*cmd):
    if cmd[0] != "yt-dlp":
        return subprocess.run(cmd, capture_output=True, text=True)
    folder = os.path.join(tempfile.gettempdir(), "youtube-slots")
    os.makedirs(folder, exist_ok=True)
    while True:
        for n in range(SLOTS):
            f = open(os.path.join(folder, str(n)), "w")
            try:
                fcntl.flock(f, fcntl.LOCK_EX | fcntl.LOCK_NB)
            except OSError:
                f.close()
                continue
            try:
                return subprocess.run(cmd, capture_output=True, text=True)
            finally:
                time.sleep(1)
                f.close()
        time.sleep(1)


def ask(path):
    key = re.search(r"^OPENROUTER_API_KEY=(.+)$", open(ENV, encoding="utf-8").read(), re.M).group(1).strip()
    with open(path, "rb") as f:
        sound = base64.b64encode(f.read()).decode()
    body = {"model": MODEL, "temperature": 0, "max_tokens": 16000, "usage": {"include": True}, "messages": [{"role": "user", "content": [
        {"type": "text", "text": ASK}, {"type": "input_audio", "input_audio": {"data": sound, "format": "mp3"}}]}]}
    for attempt in range(3):
        try:
            req = urllib.request.Request("https://openrouter.ai/api/v1/chat/completions", json.dumps(body).encode(),
                                         {"Authorization": "Bearer " + key, "Content-Type": "application/json"})
            r = json.loads(urllib.request.urlopen(req, timeout=300).read())
            if "choices" not in r:
                raise ValueError(str(r.get("error"))[:200])
            c = r["choices"][0]
            return c["message"]["content"] or "", float(r.get("usage", {}).get("cost") or 0), c.get("finish_reason")
        except (urllib.error.HTTPError, urllib.error.URLError, TimeoutError, ValueError) as e:
            if isinstance(e, urllib.error.HTTPError) and e.code in (401, 402, 403):
                sys.exit(f"OpenRouter refused ({e.code}): stop and tell Abrar.")
            if attempt == 2:
                raise
            time.sleep(15 * (attempt + 1))


def shift(text, by):
    def f(m):
        t = int(m.group(1)) * 60 + int(m.group(2)) + by
        return f"[{t // 60}:{t % 60:02d}]"
    text = re.sub(r"\[\s*(\d+)m?:(\d+)s?\s*\]", r"[\1:\2]", text)
    return re.sub(r"\[\s*(\d+):(\d+)\s*\]", f, text)


def captions(path):
    out = []
    for line in open(path, encoding="utf-8"):
        line = re.sub(r"<[^>]+>", "", line).strip()
        if line and "-->" not in line and not line.startswith(("WEBVTT", "Kind", "Language")) and (not out or out[-1] != line):
            out.append(line)
    return " ".join(out)


WORDS = {"এক": 1, "দুই": 2, "তিন": 3, "চার": 4, "পাঁচ": 5, "ছয়": 6, "ছয়": 6, "সাত": 7, "আট": 8, "নয়": 9, "নয়": 9, "দশ": 10}


def numbers(text):
    t = re.sub(r"\[\d+:\d+\]", " ", text).translate(str.maketrans("০১২৩৪৫৬৭৮৯", "0123456789"))
    # "12-13 শ" is 1,200 to 1,300
    t = re.sub(r"(\d+)\s*-\s*(\d+)\s*(?=শো?(?!\w))", lambda m: f"{int(m[1]) * 100} {int(m[2]) * 100} ", t)
    for w, n in WORDS.items():
        t = re.sub(rf"(?<!\S){w}(?=\s*(?:লাখ|হাজার|শ|শো|মাস|বছর|রিয়াল|রিয়াল|দিনার))", str(n), t)
    return {n.replace(",", "") for n in re.findall(r"\d[\d,]*(?:\.\d+)?", t)}


def one(road, video):
    folder = os.path.join(PASS, "roads", road, "transcripts")
    os.makedirs(folder, exist_ok=True)
    target = os.path.join(folder, f"{video}.md")
    if os.path.exists(target):
        print(f"{video}: already done")
        return
    with tempfile.TemporaryDirectory() as tmp:
        url = f"https://www.youtube.com/watch?v={video}"
        r = run("yt-dlp", "-q", "--no-warnings", "-f", "ba[ext=m4a]/ba", "--write-info-json", "--write-auto-subs", "--write-subs",
                "--sub-langs", "bn,bn-orig", "--sub-format", "vtt", "-o", os.path.join(tmp, "v.%(ext)s"), url)
        if not glob.glob(os.path.join(tmp, "v.m4a")):  # captions refused or the sound blocked: try once more without captions
            time.sleep(5)
            r = run("yt-dlp", "-q", "--no-warnings", "-f", "ba/b", "--write-info-json", "-o", os.path.join(tmp, "v.%(ext)s"), url)
        info = glob.glob(os.path.join(tmp, "*.info.json"))
        sound = [f for f in glob.glob(os.path.join(tmp, "v.*")) if f.rsplit(".", 1)[-1] in ("m4a", "webm", "mp3", "opus", "mp4")]
        if not info or not sound:
            print(f"{video}: could not download: {r.stderr.strip()[-160:]}")
            return
        i = json.load(open(info[0], encoding="utf-8"))
        minutes = (i.get("duration") or 0) / 60
        global held
        with MONEY:
            if spent() + held + minutes * PER_MINUTE > LIMIT_USD:
                print(f"STOPPED before {video}: ${spent():.2f} spent, limit ${LIMIT_USD:.2f}. Only Abrar raises it.")
                return
            held += minutes * PER_MINUTE
        run("ffmpeg", "-v", "error", "-y", "-i", sound[0], "-ac", "1", "-ar", "16000", "-b:a", "32k", "-f", "segment",
            "-segment_time", str(CHUNK), os.path.join(tmp, "part%03d.mp3"))
        parts, warn = [], []
        for n, p in enumerate(sorted(glob.glob(os.path.join(tmp, "part*.mp3")))):
            text, usd, why = ask(p)
            with MONEY:
                log(video, min(minutes - n * 10, 10), usd, why or "")
            if why == "length":
                warn.append(f"part {n + 1} was cut off")
            parts.append(shift(text, n * CHUNK))
        with MONEY:
            held -= minutes * PER_MINUTE
        text = "\n".join(parts)
        if text.count("[") > 12 * max(minutes, 1) * 3:  # a time on every word: keep one a line
            text = re.sub(r"(?<!^)(?<!\n)\[\d+:\d+\]\s*(?![A-C]\b)", "", text)
        lines = [x for x in re.sub(r"\[\d+:\d+\]\s*\w:", "", text).splitlines() if len(x.strip()) > 12]
        if lines and len(set(lines)) < 0.7 * len(lines):
            warn.append("many repeated lines: the model may have looped")
        if minutes > 1 and len(text) / minutes < 350:
            warn.append(f"only {len(text) / minutes:.0f} characters a minute: speech may be missing")
        vtt = glob.glob(os.path.join(tmp, "*.bn-orig.vtt")) or glob.glob(os.path.join(tmp, "*.bn.vtt"))
        cap = captions(vtt[0]) if vtt else ""
        a, b = numbers(text), numbers(cap)
        head = {"video": url, "title": i.get("title"), "channel": i.get("channel"), "channel_url": i.get("channel_url"),
                "published": i.get("upload_date"), "minutes": round(minutes, 1), "views": i.get("view_count"),
                "transcribed": datetime.date.today().isoformat(), "model": MODEL, "warnings": "; ".join(warn) or "none",
                "numbers only in the transcript": ", ".join(sorted(a - b)) or "none",
                "numbers only in YouTube's captions": (", ".join(sorted(b - a)) or "none") if cap else "no captions"}
        with open(target, "w", encoding="utf-8") as f:
            f.write("\n".join(f"- {k}: {v}" for k, v in head.items()) + f"\n\n## Transcript\n\n{text}\n\n## YouTube's captions\n\n{cap or 'None.'}\n")
        print(f"{video}: {minutes:.1f} min, {len(text)} characters, warnings: {head['warnings']}; spent so far ${spent():.3f}")


if __name__ == "__main__":
    if "--spent" in sys.argv:
        print(f"${spent():.3f} of ${LIMIT_USD:.2f}")
    elif len(sys.argv) < 3 or not os.path.isdir(os.path.join(PASS, "roads", sys.argv[1], "transcripts")):
        sys.exit(__doc__)
    else:
        with open(os.path.join(PASS, "scripts", ".lock"), "w") as lock:
            fcntl.flock(lock, fcntl.LOCK_EX)  # one run at a time; inside it, eight videos at once
            with ThreadPoolExecutor(8) as pool:
                list(pool.map(lambda v: one(sys.argv[1], v), dict.fromkeys(sys.argv[2:])))
