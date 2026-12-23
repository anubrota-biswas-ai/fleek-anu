#!/usr/bin/env python3
"""Get a finished cut ready for edit.mjs, and check the result. Everything runs on this machine.

    python3 motion/prep.py shots talk.mp4 --work folder             # cut times and a picture of every shot
    python3 motion/prep.py cutout talk.mp4 3-5.28 20.04-25.6 --work folder    # masks, for words behind the person
    python3 motion/prep.py check talk.mp4 final.mp4                 # same length, same frames, same sound

Needs ffmpeg. cutout also needs: pip install onnxruntime numpy
"""
import argparse, os, re, subprocess, sys, urllib.request
from concurrent.futures import ThreadPoolExecutor

MODEL = 'https://github.com/PeterL1n/RobustVideoMatting/releases/download/v1.0.0/rvm_mobilenetv3_fp32.onnx'
ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
ap.add_argument('job', choices=['shots', 'cutout', 'check']); ap.add_argument('video'); ap.add_argument('more', nargs='*')
ap.add_argument('--work', default='.'); ap.add_argument('--jobs', type=int, default=4)
a = ap.parse_args(); os.makedirs(a.work, exist_ok=True)
if not os.path.exists(a.video): sys.exit('No such file: ' + a.video)

def run(*c): return subprocess.run(c, capture_output=True, text=True)
def probe(f):
    s = run('ffprobe', '-v', 'error', '-count_packets', '-select_streams', 'v:0', '-show_entries', 'stream=width,height,r_frame_rate,nb_read_packets', '-of', 'csv=p=0', f).stdout.strip().split(',')
    if len(s) < 4: sys.exit('Not a video: ' + f)
    n, d = map(int, s[2].split('/')); return int(s[0]), int(s[1]), n / d, int(s[3])

def shots():
    w, h, fps, n = probe(a.video)
    if (w, h, fps) != (1920, 1080, 25): print(f'Convert this first: edit.mjs needs 1920 x 1080 at 25 frames a second, this is {w} x {h} at {fps:g}.')
    log = run('ffmpeg', '-i', a.video, '-an', '-vf', "scale=480:-2,select='gt(scene,0.18)',showinfo", '-f', 'null', '-').stderr
    cuts = [0.0] + [round(float(t), 2) for t in re.findall(r'pts_time:([\d.]+)', log)]; ends = cuts[1:] + [round(n / fps, 2)]
    pics = []
    def pic(i):
        f = os.path.join(a.work, f'.shot{i:03}.png'); run('ffmpeg', '-v', 'error', '-y', '-ss', str((cuts[i] + ends[i]) / 2), '-i', a.video, '-frames:v', '1', '-vf', 'scale=480:270', f); return f
    with ThreadPoolExecutor(a.jobs) as x: pics = list(x.map(pic, range(len(cuts))))
    rows = -(-len(pics) // 5); out = os.path.join(a.work, 'shots.jpg')
    run('ffmpeg', '-v', 'error', '-y', '-start_number', '0', '-i', os.path.join(a.work, '.shot%03d.png'), '-vf', f'tile=5x{rows}:padding=6', '-frames:v', '1', out)
    for f in pics: os.path.exists(f) and os.remove(f)
    for i, (s, e) in enumerate(zip(cuts, ends)): print(f'{i + 1:3}  {s:7.2f} to {e:7.2f}')
    print('Pictures, five to a row in the same order:', out)

def cutout():
    try: import numpy as np, onnxruntime as ort
    except ImportError: sys.exit('Run: pip install onnxruntime numpy')
    if not a.more: sys.exit('Say which stretches, for example 3-5.28 20.04-25.6')
    W, H, fps, _ = probe(a.video); home = os.path.expanduser('~/.cache/motion'); model = os.path.join(home, 'rvm.onnx')
    if not os.path.exists(model): os.makedirs(home, exist_ok=True); urllib.request.urlretrieve(MODEL, model + '.part'); os.rename(model + '.part', model)
    def one(span):
        s, e = map(float, span.split('-')); name = 'm' + str(round(s * 100)) + '.mkv'; o = ort.SessionOptions(); o.intra_op_num_threads = 1; net = ort.InferenceSession(model, o)
        p = subprocess.Popen(['ffmpeg', '-v', 'error', '-ss', str(max(0, s - .5 / fps)), '-i', a.video, '-frames:v', str(round((e - s) * fps)), '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-'], stdout=subprocess.PIPE)
        q = subprocess.Popen(['ffmpeg', '-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'gray', '-s', f'{W}x{H}', '-r', str(fps), '-i', '-', '-c:v', 'ffv1', os.path.join(a.work, name)], stdin=subprocess.PIPE)
        r, first, L, R = [np.zeros((1, 1, 1, 1), np.float32)] * 4, True, W, 0; band = slice(round(H * .2), round(H * .34)) # where the top line of words sits
        while True:
            b = p.stdout.read(W * H * 3)
            if len(b) < W * H * 3: break
            x = np.frombuffer(b, np.uint8).reshape(1, H, W, 3).transpose(0, 3, 1, 2).astype(np.float32) / 255
            for _ in range(6 if first else 1): _fg, m, *r = net.run(None, {'src': x, 'r1i': r[0], 'r2i': r[1], 'r3i': r[2], 'r4i': r[3], 'downsample_ratio': np.array([.3], np.float32)})
            first = False; m = (m[0, 0] * 255 + .5).astype(np.uint8); q.stdin.write(m.tobytes()); on = np.where((m[band] > 128).sum(0) > 4)[0]
            if len(on): L, R = min(L, on[0]), max(R, on[-1])
        q.stdin.close(); q.wait(); k = 1280 / W
        return f"    {{ file: '{name}', from: {s:g}, to: {e:g} }}," + (f'   // head: [{max(0, round(L * k) - 14)}, {round(R * k) + 14}]' if R > L else '   // nobody at head height')
    with ThreadPoolExecutor(a.jobs) as x: out = list(x.map(one, a.more))
    print('Paste into the edit. head is where words must stop on the left and may start on the right.\n  mattes: ['); print('\n'.join(out)); print('  ],')

def check():
    if not a.more: sys.exit('Give the source, then the finished file.')
    A, B = probe(a.video), probe(a.more[0]); ok = True
    def say(good, s):
        nonlocal ok; ok &= good; print('ok  ' if good else 'BAD ', s)
    say(A == B, f'size, speed and frame count: {A} and {B}')
    sound = [run('ffmpeg', '-v', 'error', '-i', f, '-map', '0:a', '-c', 'copy', '-f', 'md5', '-').stdout.strip() for f in (a.video, a.more[0])]
    say(sound[0] == sound[1], 'sound is a straight copy'); err = run('ffmpeg', '-v', 'error', '-i', a.more[0], '-map', '0:v', '-f', 'null', '-').stderr
    say(not err, 'every frame opens' + (': ' + err[:200] if err else '')); sys.exit(0 if ok else 1)

{'shots': shots, 'cutout': cutout, 'check': check}[a.job]()
