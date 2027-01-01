#!/usr/bin/env python3
"""Reads a script aloud for a film, and puts the voice over its music.

  pip install kokoro-onnx soundfile          (once)
  python3 motion/voice.py say lines.json --voice bf_emma --out folder/voice.wav
  python3 motion/voice.py mix film.mp4 folder/voice.wav --out final.mp4

lines.json is a list: [{"at": 0.45, "say": "Building an app shouldn't need a developer.", "speed": 0.9}, ...]
`at` is the second at which the line starts in the film. After `say`, get the time of each word with transcribe.py.

The voice is Kokoro-82M, which runs on this machine and is free to use for anything (Apache 2.0). It is a computer voice, so say so when you hand over.
Voices: bf_emma, bf_isabella (British women), bm_george, bm_fable (British men), af_heart, am_michael (American). More: hexgrad/Kokoro-82M.
Nothing is sent anywhere. The model, about 330 MB, is fetched once from Hugging Face into ~/.cache/kokoro-voice."""
import argparse, json, os, subprocess, sys, urllib.request

HOME, FROM = os.path.expanduser('~/.cache/kokoro-voice'), 'https://huggingface.co/onnx-community/Kokoro-82M-v1.0-ONNX/resolve/main/'
# the phonemes the model was taught, where they differ from what the phonemizer writes
SOUNDS = [('aɪ', 'I'), ('əʊ', 'Q'), ('oʊ', 'O'), ('aʊ', 'W'), ('eɪ', 'A'), ('ɔɪ', 'Y'), ('tʃ', 'ʧ'), ('dʒ', 'ʤ'), ('ɐ', 'ə')]


def fetch(remote, name):
    path = os.path.join(HOME, name)
    if not os.path.exists(path):
        os.makedirs(HOME, exist_ok=True); print('Fetching', name); urllib.request.urlretrieve(FROM + remote, path + '.part'); os.replace(path + '.part', path)
    return path


def say(a):
    try: import numpy as np, onnxruntime as ort, soundfile as sf; from kokoro_onnx.tokenizer import Tokenizer
    except ImportError: sys.exit('Run: pip install kokoro-onnx soundfile')
    lines, rate = json.load(open(a.lines)), 24000
    vocab = json.load(open(fetch('tokenizer.json', 'tokenizer.json')))['model']['vocab']; style = np.fromfile(fetch(f'voices/{a.voice}.bin', a.voice + '.bin'), np.float32).reshape(-1, 1, 256)
    model, words, clips = ort.InferenceSession(fetch('onnx/model.onnx', 'model.onnx'), providers=['CPUExecutionProvider']), Tokenizer(), []
    for l in lines:
        p = words.phonemize(l['say'], 'en-us' if a.voice[0] == 'a' else 'en-gb')
        for x, y in SOUNDS: p = p.replace(x, y)
        ids = [vocab[c] for c in p if c in vocab]
        x = model.run(None, {'input_ids': np.array([[0, *ids, 0]], np.int64), 'style': style[len(ids)], 'speed': np.array([l.get('speed', .9)], np.float32)})[0].reshape(-1)
        loud = np.where(abs(x) > .006)[0]; x = x[max(0, loud[0] - 160):loud[-1] + 1400]; n = np.arange(len(x)); clips.append((int(l['at'] * rate), x * np.minimum(1, np.minimum(n, n[::-1]) / 200)))
        end = l['at'] + len(x) / rate; print(f"{l['at']:6.2f} to {end:6.2f}  {l['say']}")
    for (at, x), (nxt, _), l in zip(clips, clips[1:], lines):
        if at + len(x) > nxt: print('Runs into the next line:', l['say'])
    out = np.zeros(max(at + len(x) for at, x in clips) + rate, np.float32)
    for at, x in clips: out[at:at + len(x)] += x
    sf.write(a.out, out, rate); print(a.out)


def mix(a):
    """A little warmth and evenness on the voice, a hint of a room, and music that dips while someone speaks."""
    if a.as_is: voice = '[1:a]aresample=48000,loudnorm=I=-16:TP=-2:LRA=11:linear=true,aresample=48000,aformat=channel_layouts=stereo,apad,asplit=2[v][k];'; tail = '[v][d]amix=inputs=2'
    else: voice = ('[1:a]aresample=48000,highpass=f=75,equalizer=f=220:t=q:w=1:g=1.5,equalizer=f=3400:t=q:w=1.2:g=1.5,acompressor=threshold=-22dB:ratio=2.5:attack=8:release=140:makeup=1.6,'
             'loudnorm=I=-16:TP=-2:LRA=9,aresample=48000,aformat=channel_layouts=stereo,apad,asplit=3[v][k][r];[r]aecho=0.8:0.5:31|47:0.10|0.07,volume=-9dB[room];'); tail = '[v][d][room]amix=inputs=3'
    chain = (voice + f'[0:a]volume={a.music}dB,equalizer=f=1800:t=q:w=.8:g=-2[m];[m][k]sidechaincompress=threshold=0.02:ratio=3.2:attack=60:release=420[d];{tail}:duration=longest:normalize=0,alimiter=limit=0.84:level=0[a]')
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', a.film, '-i', a.voice, '-filter_complex', chain, '-map', '0:v', '-map', '[a]', '-c:v', 'copy', '-c:a', 'aac', '-b:a', '256k', '-ar', '48000', '-shortest', '-movflags', '+faststart', a.out], check=True); print(a.out)


p = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter); s = p.add_subparsers(dest='do', required=True)
q = s.add_parser('say'); q.add_argument('lines'); q.add_argument('--voice', default='bf_emma'); q.add_argument('--out', default='voice.wav')
q = s.add_parser('mix'); q.add_argument('film'); q.add_argument('voice'); q.add_argument('--out', default='final.mp4'); q.add_argument('--music', type=float, default=0, help='louder or quieter music, in dB'); q.add_argument('--as-is', action='store_true', help='a real or finished recording: set its loudness and leave the voice alone')
a = p.parse_args(); {'say': say, 'mix': mix}[a.do](a)
