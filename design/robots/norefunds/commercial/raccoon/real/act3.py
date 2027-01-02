# HIS LINES IN THE AUSTRALIAN VOICE (the owner, 2027-01-02: "It's hard to understand all we need to go to the Australian voice"; and before it: "make his pauses shorter ... a chipper sleazy racoon"):
# the open VITS model trained on the VCTK research set, its speaker p326 (sid 28; "Australian voice A" of the samples), the same words, every pause inside a line cut short and the line a little quicker. A listener program checks the words are still heard.
# python -I act3.py <model dir> <asr dir> <out dir> [sid] [tempo]
import sys, os, json, re, subprocess, numpy as np, soundfile as sf, librosa, sherpa_onnx as so
D, AD, OUT = sys.argv[1:4]; sid = int(sys.argv[4]) if len(sys.argv) > 4 else 28; TEMPO = float(sys.argv[5]) if len(sys.argv) > 5 else 1.08; os.makedirs(OUT, exist_ok=True); SR = 44100; FPS = 12; GAP = .12
tts = so.OfflineTts(so.OfflineTtsConfig(model=so.OfflineTtsModelConfig(vits=so.OfflineTtsVitsModelConfig(model=D + '/vits-vctk.onnx', lexicon=D + '/lexicon.txt', tokens=D + '/tokens.txt', noise_scale=.75, noise_scale_w=.8), num_threads=1, provider='cpu')))
R = so.OfflineRecognizer.from_whisper(encoder=AD + '/base.en-encoder.int8.onnx', decoder=AD + '/base.en-decoder.int8.onnx', tokens=AD + '/base.en-tokens.txt', num_threads=1); W = lambda s: re.sub(r"[^a-z' ]", ' ', s.lower()).split()
LN = [("Huh. That's actually good.", "Huh! That's actually good."), ("Listen. Don't take my word for it.", "Listen, don't take my word for it."), ("No pressure. Think it over.", "No pressure! Think it over."), ("I'll be right here. Drinking yours.", "I'll be right here, drinking yours."),
      ("It's fine. It's just fire.", "It's fine! It's just fire."), ("Everywhere. For a while.", "Everywhere! For a while."), ("And the energy?", "And the energy?"), ("I didn't sit down till Tuesday.", "I didn't sit down till Tuesday!")]
def tighten(x, sr, gap):
    iv = librosa.effects.split(x, top_db=36, frame_length=1024, hop_length=256); out = []; longest = 0
    for i, (a, b) in enumerate(iv):
        if i: g = (a - iv[i - 1][1]) / sr; longest = max(longest, g); out.append(np.zeros(int(min(g, gap) * sr), x.dtype))
        out.append(x[max(0, a - 200):b + 200])
    return np.concatenate(out), longest
Rr = []
for i, (words, said) in enumerate(LN):
    a = tts.generate(said, sid=sid, speed=1.0); x = np.array(a.samples, 'f4'); x = librosa.effects.trim(x, top_db=40)[0]; x, longest = tighten(x, a.sample_rate, GAP); x = librosa.effects.time_stretch(x, rate=TEMPO); y = librosa.resample(x, orig_sr=a.sample_rate, target_sr=SR); y = y / np.abs(y).max() * .9; sf.write(f'{OUT}/{i}.wav', y, SR)
    s = R.create_stream(); s.accept_waveform(SR, y); R.decode_stream(s); heard = W(s.result.text); want = W(words); ok = sum(w in heard for w in want) / len(want)
    h = SR // FPS; z = np.concatenate([y, np.zeros(h)]); e = np.array([np.sqrt(np.mean(z[j:j + h] ** 2)) for j in range(0, len(y), h)]); e = np.clip(e / np.percentile(e, 90), 0, 1)
    Rr.append({'t': words, 'd': round(len(y) / SR, 3), 'env': [round(float(q), 3) for q in e]}); print(i, f"{len(y) / SR:.2f}s  longest pause was {longest:.2f}s  heard {ok:.0%}: {' '.join(heard)}")
json.dump(Rr, open(f'{OUT}/lines.json', 'w'))
