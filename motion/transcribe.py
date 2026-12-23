#!/usr/bin/env python3
"""Turn speech into timed caption words. Runs on this machine; the audio is not uploaded.

    pip install faster-whisper        # also needs ffmpeg
    python3 motion/transcribe.py talk.mp4                  # writes talk.words.json and talk.srt

Fix any wrong words in the .words.json file, then pass it to the exporter with --words. To put the fixes in the
subtitles too, run it again on that file: python3 motion/transcribe.py talk.words.json
"""
import argparse, json, os, subprocess, sys
os.environ.setdefault('HF_HUB_DISABLE_XET', '1')  # plain downloads get through more networks

ap = argparse.ArgumentParser()
ap.add_argument('video')
ap.add_argument('--model', default='mobiuslabsgmbh/faster-whisper-large-v3-turbo', help='model name or folder')
ap.add_argument('--language', default=None, help='for example en; found automatically if left out')
ap.add_argument('--names', default='', help='names and product words to spell correctly, separated by commas')
ap.add_argument('--out', default=None, help='output path without the ending')
a = ap.parse_args()
if not os.path.exists(a.video): sys.exit('No such file: ' + a.video)
fixed = a.video.endswith('.json')
if fixed: words = json.load(open(a.video))
else:
    try: from faster_whisper import WhisperModel
    except ImportError: sys.exit('Run: pip install faster-whisper')

    import numpy as np
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', a.video, '-vn', '-ac', '1', '-ar', '16000', '-f', 'f32le', '-'], stdout=subprocess.PIPE)
    if raw.returncode or not raw.stdout: sys.exit('Could not read any sound from ' + a.video)
    sound = np.frombuffer(raw.stdout, np.float32)

    model = WhisperModel(a.model, device='auto', compute_type='int8')
    segs, info = model.transcribe(sound, language=a.language, word_timestamps=True, vad_filter=True, beam_size=5,
                                  condition_on_previous_text=False, hotwords=a.names or None)
    words = [{'text': w.word.strip(), 'start': round(w.start, 3), 'end': round(w.end, 3), 'sure': round(w.probability, 2)}
             for s in segs for w in s.words if w.word.strip()]
    if not words: sys.exit('No speech found.')
base = a.out or (a.video[:-5].removesuffix('.words') if fixed else os.path.splitext(a.video)[0])
if not fixed: json.dump(words, open(base + '.words.json', 'w'), indent=0, ensure_ascii=False)

def clock(t):
    ms = round(t * 1000); return f'{ms // 3600000:02}:{ms // 60000 % 60:02}:{ms // 1000 % 60:02},{ms % 1000:03}'
lines, cur = [], []
for w in words:  # same line breaks as the captions: 26 letters, a pause, or a full stop
    if cur and (len(' '.join(x['text'] for x in cur + [w])) > 26 or w['start'] - cur[-1]['end'] > .5 or cur[-1]['text'][-1] in '.?!'):
        lines.append(cur); cur = []
    cur.append(w)
lines.append(cur)
with open(base + '.srt', 'w') as f:
    for i, l in enumerate(lines, 1): f.write(f"{i}\n{clock(l[0]['start'])} --> {clock(l[-1]['end'])}\n{' '.join(x['text'] for x in l)}\n\n")
low = [f"{w['text']} at {w['start']:.1f} s" for w in words if w.get('sure', 1) < .5]
print(f'{len(words)} words, {base}.srt' if fixed else f'{len(words)} words, language {info.language}, {base}.words.json')
if low and not fixed: print('Check these:', ', '.join(low))
