# (the lines: the owner's picks from the interview of 2027-01-02, and the owner's own "Listen, don't take my word for it")
# his lines in voice 40 (Kokoro zm_yunyang, slow), and how loud he is at each of 12 frames a second (for his jaw). python voice.py <out dir>
import sys, os, json, numpy as np, soundfile as sf, librosa, kokoro_onnx, onnxruntime as ort
OUT = sys.argv[1]; os.makedirs(OUT, exist_ok=True); VX = '/tmp/claude-0/s/376441423703/scratchpad/vox/dl/'; SR = 44100; FPS = 12
k = kokoro_onnx.Kokoro.from_session(ort.InferenceSession(VX + 'kokoro-v1.0.onnx', providers=['CPUExecutionProvider']), VX + 'voices-v1.0.bin'); V = np.load(VX + 'voices-v1.0.bin')
LN = ["Huh. That's actually good.", "Listen. Don't take my word for it.", "No pressure. Think it over.", "I'll be right here. Drinking yours.", "It's fine. It's just fire.", "Everywhere. For a while.", "And the energy?", "I didn't sit down till Tuesday."]; R = []
for i, t in enumerate(LN):
    x, _ = k.create(t, voice=V['zm_yunyang'].astype(np.float32), speed=.86, lang='en-us'); x = librosa.effects.trim(x, top_db=42)[0]; x = librosa.resample(x, orig_sr=24000, target_sr=SR); x = x / np.abs(x).max() * .9; sf.write(f'{OUT}/{i}.wav', x, SR)
    h = SR // FPS; z = np.concatenate([x, np.zeros(h)]); e = np.array([np.sqrt(np.mean(z[j:j + h] ** 2)) for j in range(0, len(x), h)]); e = np.clip(e / np.percentile(e, 90), 0, 1); R.append({'t': t, 'd': round(len(x) / SR, 3), 'env': [round(float(v), 3) for v in e]}); print(i, t, R[-1]['d'])
json.dump(R, open(f'{OUT}/lines.json', 'w'))
