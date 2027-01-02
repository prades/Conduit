# HIS LINES, DIRECTED (the owner, 2027-01-02: "his voice works fine. It's just you have to make him make his pauses shorter. Get a real director in and have acting classes for this actor. Have him play as a chipper sleazy racoon but he doesn't have to actually sound like a racoon at all"):
# the same voice (voice 40, Kokoro zm_yunyang) and the same words, played brighter: quicker, every pause inside a line cut short, his pitch lifted and made to move more, a little smile in the sound. It checks each take by a listener program (that the words are still heard) and prints the pauses and the pitch.
# python act2.py <out dir> <style: chipper | sleazy>
import sys, os, json, re, glob, numpy as np, soundfile as sf, librosa, pyworld as pw, kokoro_onnx, onnxruntime as ort, sherpa_onnx as so
OUT, STYLE = sys.argv[1], sys.argv[2]; os.makedirs(OUT, exist_ok=True); VX = '/tmp/claude-0/s/376441423703/scratchpad/vox/dl/'; SR = 44100; FPS = 12
ST = {'chipper': dict(speed=1.0, gap=.11, up=1.3, wide=1.4, smile=1.035), 'sleazy': dict(speed=.94, gap=.13, up=.5, wide=1.65, smile=1.02)}[STYLE]
opt = ort.SessionOptions(); opt.intra_op_num_threads = 1; k = kokoro_onnx.Kokoro.from_session(ort.InferenceSession(VX + 'kokoro-v1.0.onnx', opt, providers=['CPUExecutionProvider']), VX + 'voices-v1.0.bin'); V = np.load(VX + 'voices-v1.0.bin')
d_ = glob.glob(VX + 'asr/*/')[0]; R = so.OfflineRecognizer.from_whisper(encoder=d_ + 'base.en-encoder.int8.onnx', decoder=d_ + 'base.en-decoder.int8.onnx', tokens=d_ + 'base.en-tokens.txt', num_threads=1); W = lambda s: re.sub(r"[^a-z' ]", ' ', s.lower()).split()
# the words are the owner's picks; only the marks that tell the voice how to say them are the director's
LN = [("Huh. That's actually good.", "Huh! That's actually good."), ("Listen. Don't take my word for it.", "Listen, don't take my word for it."), ("No pressure. Think it over.", "No pressure! Think it over."), ("I'll be right here. Drinking yours.", "I'll be right here, drinking yours."),
      ("It's fine. It's just fire.", "It's fine! It's just fire."), ("Everywhere. For a while.", "Everywhere! For a while."), ("And the energy?", "And the energy?"), ("I didn't sit down till Tuesday.", "I didn't sit down till Tuesday!")]
def tighten(x, sr, gap):      # every silence inside the line cut to 'gap'
    iv = librosa.effects.split(x, top_db=36, frame_length=1024, hop_length=256); out = []; longest = 0
    for i, (a, b) in enumerate(iv):
        if i: g = (a - iv[i - 1][1]) / sr; longest = max(longest, g); out.append(np.zeros(int(min(g, gap) * sr), x.dtype))
        out.append(x[max(0, a - 200):b + 200])
    return np.concatenate(out), longest
def play(x, sr, up, wide, smile):      # his pitch up by 'up' semitones and moving 'wide' times as much round its middle; the sound's colour a little brighter, as a smile does
    x = x.astype(np.float64); f0, t = pw.harvest(x, sr, f0_floor=60, f0_ceil=420, frame_period=5); sp = pw.cheaptrick(x, f0, t, sr); ap = pw.d4c(x, f0, t, sr); v = f0 > 0; lf = np.log(f0[v]); m = np.median(lf); before = np.std(lf) * 12 / np.log(2)
    f2 = f0.copy(); f2[v] = np.exp(np.clip(m + up * np.log(2) / 12 + (lf - m) * wide, np.log(70), np.log(400)))
    n = sp.shape[1]; idx = np.clip(np.arange(n) / smile, 0, n - 1); lo = np.floor(idx).astype(int); hi = np.minimum(lo + 1, n - 1); fr = idx - lo; sp2 = sp[:, lo] * (1 - fr) + sp[:, hi] * fr
    return pw.synthesize(f2, np.ascontiguousarray(sp2), ap, sr, 5), before, np.std(np.log(f2[v])) * 12 / np.log(2)
Rr = []
for i, (words, said) in enumerate(LN):
    x, sr = k.create(said, voice=V['zm_yunyang'].astype(np.float32), speed=ST['speed'], lang='en-us'); x = librosa.effects.trim(x, top_db=42)[0]; x, longest = tighten(x, sr, ST['gap']); y, b4, af = play(x, sr, ST['up'], ST['wide'], ST['smile'])
    y = librosa.resample(y.astype(np.float32), orig_sr=sr, target_sr=SR); y = y / np.abs(y).max() * .9; sf.write(f'{OUT}/{i}.wav', y, SR)
    s = R.create_stream(); s.accept_waveform(SR, y); R.decode_stream(s); heard = W(s.result.text); want = W(words); ok = sum(w in heard for w in want) / len(want)
    h = SR // FPS; z = np.concatenate([y, np.zeros(h)]); e = np.array([np.sqrt(np.mean(z[j:j + h] ** 2)) for j in range(0, len(y), h)]); e = np.clip(e / np.percentile(e, 90), 0, 1)
    Rr.append({'t': words, 'd': round(len(y) / SR, 3), 'env': [round(float(q), 3) for q in e]}); print(i, f"{len(y) / SR:.2f}s  longest pause was {longest:.2f}s now {min(longest, ST['gap']):.2f}s  pitch moves {b4:.1f} -> {af:.1f} semitones  heard {ok:.0%}: {' '.join(heard)}")
json.dump(Rr, open(f'{OUT}/lines.json', 'w'))
