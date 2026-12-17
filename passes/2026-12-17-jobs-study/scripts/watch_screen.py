"""Write down what is shown on the screen in how-to videos (apps, government sites), which the sound alone doesn't say.

  python3 scripts/watch_screen.py <road> <video id> [<video id> ...]

First transcribes the sound if that isn't done (transcribe.py), then adds "## What is on the screen" to the same file:
each step with its time, the exact words on the buttons, what is typed and what comes next. Same spending limit and ledger.
Apps change: check every step against the official site before it goes into a guide, and give the video's date."""
import base64, glob, json, os, re, sys, tempfile, time, urllib.error, urllib.request
from concurrent.futures import ThreadPoolExecutor
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import transcribe as T

PIECE = 300        # seconds of video in one question
PER_MINUTE = 0.004 # assumed before knowing; 0.002 measured on 17 Dec 2026
LOOK = """This is part of a Bangla how-to video about going abroad for work. Write in plain English what is SHOWN, step by step. One line for each step:
[m:ss] the app or site (its web address if you can read it) | what is tapped or typed, with the exact words on the button or menu in the language shown, in "quotes" | what appears next, with exact words in "quotes".
Then these lines, each only if true:
Dates on the screen: ...
Prices or waiting times shown or said: ...
Warnings shown: ...
Asks people to pay or contact him: ...
Not readable: ...
Write "(not readable)" instead of guessing. Never write anyone's name, or a passport, ID, visa, iqama, phone or account number: write "(number)" or "(name)". If nothing but a person talking is shown, write only: Only talking."""


def look(path):
    key = re.search(r"^OPENROUTER_API_KEY=(.+)$", open(T.ENV, encoding="utf-8").read(), re.M).group(1).strip().strip("\"'")
    film = "data:video/mp4;base64," + base64.b64encode(open(path, "rb").read()).decode()
    body = {"model": T.MODEL, "temperature": 0, "usage": {"include": True}, "messages": [{"role": "user", "content": [
        {"type": "text", "text": LOOK}, {"type": "video_url", "video_url": {"url": film}}]}]}
    for attempt in range(3):
        try:
            r = json.load(urllib.request.urlopen(urllib.request.Request("https://openrouter.ai/api/v1/chat/completions", json.dumps(body).encode(),
                          {"Authorization": "Bearer " + key, "Content-Type": "application/json"}), timeout=300))
            if "choices" not in r: raise ValueError(str(r.get("error"))[:200])
            return r["choices"][0]["message"]["content"] or "", float(r.get("usage", {}).get("cost") or 0)
        except (urllib.error.HTTPError, urllib.error.URLError, TimeoutError, ValueError) as e:
            if isinstance(e, urllib.error.HTTPError) and e.code in (401, 402, 403): sys.exit(f"OpenRouter refused ({e.code}): stop and tell Abrar.")
            if attempt == 2: raise
            time.sleep(15 * (attempt + 1))


def one(road, video):
    target = os.path.join(T.PASS, "roads", road, "transcripts", f"{video}.md")
    T.one(road, video)
    if not os.path.exists(target): return
    text = open(target, encoding="utf-8").read()
    if "## What is on the screen" in text: return print(f"{video}: screen already done")
    minutes = float((re.search(r"^- minutes: ([\d.]+)", text, re.M) or [0, 5])[1])
    if T.spent() + minutes * PER_MINUTE > T.LIMIT_USD: return print(f"STOPPED before {video}: the limit of ${T.LIMIT_USD:.2f} is near. Only Abrar raises it.")
    with tempfile.TemporaryDirectory() as tmp:
        r = T.run("yt-dlp", "-q", "--no-warnings", "-f", "bv*[height<=480][ext=mp4]+ba[ext=m4a]/b[height<=480]/b", "--merge-output-format", "mp4",
                  "-o", os.path.join(tmp, "v.%(ext)s"), f"https://www.youtube.com/watch?v={video}")
        film = glob.glob(os.path.join(tmp, "v.mp4"))
        if not film: return print(f"{video}: could not download the picture: {r.stderr.strip()[-160:]}")
        T.run("ffmpeg", "-v", "error", "-y", "-i", film[0], "-vf", "fps=2,scale=-2:480", "-c:v", "libx264", "-crf", "30", "-preset", "veryfast", "-g", "20", "-c:a", "aac", "-b:a", "32k", "-ac", "1",
              "-f", "segment", "-segment_time", str(PIECE), "-reset_timestamps", "1", "-force_key_frames", f"expr:gte(t,n_forced*{PIECE})", os.path.join(tmp, "p%02d.mp4"))
        parts = []
        for n, p in enumerate(sorted(glob.glob(os.path.join(tmp, "p*.mp4")))):
            said, usd = look(p)
            with T.MONEY: T.log(video, min(minutes - n * PIECE / 60, PIECE / 60), usd, "screen")
            parts.append(T.shift(said, n * PIECE))
    said = "\n".join(parts).strip()
    i = text.index("## YouTube's captions") if "## YouTube's captions" in text else len(text)
    open(target, "w", encoding="utf-8").write(text[:i] + f"## What is on the screen\n\nRead from the picture by {T.MODEL}. Times are within a few seconds.\n\n{said}\n\n" + text[i:])
    print(f"{video}: screen written, {len(said)} characters; spent so far ${T.spent():.3f}")


if __name__ == "__main__":
    if len(sys.argv) < 3: sys.exit(__doc__)
    os.makedirs(os.path.join(T.PASS, "roads", sys.argv[1], "transcripts"), exist_ok=True)
    with ThreadPoolExecutor(4) as ex: list(ex.map(lambda v: one(sys.argv[1], v), sys.argv[2:]))
