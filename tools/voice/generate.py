"""Records every sentence of the app in each voice, into public/voice/.

Needs Node, ffmpeg and:  pip install edge-tts
Run from the project folder:  python tools/voice/generate.py
Only missing sentences are recorded, and recordings no longer used are deleted.

edge-tts is an unofficial client of Microsoft Edge's read-aloud service; Microsoft does not license
that audio for use in apps. The same voices are available, licensed, from Azure Speech.
"""
import asyncio, json, os, re, subprocess, sys, tempfile
import edge_tts

OUT = "public/voice"
# cut the silence at both ends, and shorten pauses inside a sentence
TIGHTEN = ("silenceremove=start_periods=1:start_threshold=-45dB:start_silence=0.02:"
           "stop_periods=-1:stop_threshold=-45dB:stop_duration=0.2:stop_silence=0.14")


def voices():
    source = open("src/scripts/audio/clips.js", encoding="utf-8").read()
    return re.findall(r'id: "([^"]+)", lang: "(\w+)", name: "[^"]+", speaker: "([^"]+)", pitch: "([^"]+)"', source)


async def record(text, speaker, pitch, target, gate, failed):
    async with gate:
        raw = os.path.join(tempfile.gettempdir(), "koi-voice-" + speaker + "-" + os.path.basename(target))
        for attempt in range(5):
            try:
                await edge_tts.Communicate(text, speaker, pitch=pitch).save(raw)
                subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", raw, "-af", TIGHTEN,
                                "-ac", "1", "-ar", "24000", "-b:a", "32k", target], check=True)
                os.remove(raw)
                return
            except Exception as error:
                if attempt == 4:
                    failed.append((target, str(error)[:100]))
                await asyncio.sleep(3 * (attempt + 1))


async def main():
    phrases = json.loads(subprocess.run(["node", "tools/voice/phrases.mjs"], capture_output=True, check=True).stdout.decode("utf-8"))
    failed = []
    for voice, lang, speaker, pitch in voices():
        folder = os.path.join(OUT, voice)
        os.makedirs(folder, exist_ok=True)
        mine = [p for p in phrases if p["lang"] == lang]
        wanted = {p["name"] + ".mp3" for p in mine}
        for old in os.listdir(folder):
            if old.endswith(".mp3") and old not in wanted:
                os.remove(os.path.join(folder, old))
        gate = asyncio.Semaphore(4)
        todo = [p for p in mine if not os.path.exists(os.path.join(folder, p["name"] + ".mp3"))]
        print(voice, len(mine), "sentences,", len(todo), "to record", flush=True)
        await asyncio.gather(*(record(p["text"], speaker, pitch, os.path.join(folder, p["name"] + ".mp3"), gate, failed) for p in todo))
        have = sorted(f[:-4] for f in os.listdir(folder) if f.endswith(".mp3") and os.path.getsize(os.path.join(folder, f)) > 500)
        with open(os.path.join(folder, "list.json"), "w") as out:
            json.dump(have, out)
        print(voice, "done:", len(have), "of", len(mine), flush=True)
    for target, error in failed[:10]:
        print("FAILED", target, error)
    sys.exit(1 if failed else 0)


asyncio.run(main())
