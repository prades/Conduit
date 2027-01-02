# the clip's sound: his eight lines where his mouth moves, the street's hum, and for the burst and the run his own song with booms and the hydrants going off. python snd.py <v dir> <out.wav>
import sys, json, numpy as np, soundfile as sf, librosa
from scipy.signal import butter, lfilter
V, OUT = sys.argv[1], sys.argv[2]; SR = 44100
# the cut's times: the first one (the slow takes), or with a third word 'directed' the tighter one played to act2.py's takes (rac_anim.py prints these as TIMES)
if len(sys.argv) > 3 and sys.argv[3] == 'aussie': A, B, C = 50 / 12, 58 / 12, 3.5; MAIN = ((0, 2.0), (1, 4.753), (2, 7.062), (3, 8.998)); INSL = ((4, .12), (5, 2.142), (6, 3.906)); MONT0 = 20 / 12; TAIL = (141 - 50) / 12; VO = .6      # the Australian voice's cut (act3.py)
elif len(sys.argv) > 3: A, B, C = 45 / 12, 50 / 12, 3.5; MAIN = ((0, 2.0), (1, 4.315), (2, 6.529), (3, 8.13)); INSL = ((4, .12), (5, 1.911), (6, 3.217)); MONT0 = 17 / 12; TAIL = (129 - 45) / 12; VO = .6
else: A, B, C = 4.8, 64 / 12, 3.5; MAIN = ((0, 2.5), (1, 5.8), (2, 8.7), (3, 10.6)); INSL = ((4, .2), (5, 2.45), (6, 4.15)); MONT0 = 1.65; TAIL = 13.5 - 4.8; VO = .9
TB, TC, TD = A, A + B, A + B + C; END = TD + TAIL; N = int(END * SR); mix = np.zeros(N); rng = np.random.default_rng(3)
def put(x, t, g=1.0):
    i = int(t * SR); x = x[:max(0, N - i)]; mix[i:i + len(x)] += x * g
def filt(x, lo=None, hi=None):
    if lo: b, a = butter(2, lo / (SR / 2), 'high'); x = lfilter(b, a, x)
    if hi: b, a = butter(2, hi / (SR / 2), 'low'); x = lfilter(b, a, x)
    return x
def boom(d=.9, f=52): t = np.arange(int(d * SR)) / SR; return np.sin(2 * np.pi * f * t * (1 + .6 * np.exp(-t * 14))) * np.exp(-t * 5) + filt(rng.standard_normal(len(t)), None, 700) * np.exp(-t * 9) * .5
def burst(d=.8): t = np.arange(int(d * SR)) / SR; return filt(rng.standard_normal(len(t)), 900, 7000) * (1 - np.exp(-t * 60)) * np.exp(-t * 4.5)
def fizz(d): t = np.arange(int(d * SR)) / SR; x = filt(rng.standard_normal(len(t)), 5000); return x * (.5 + .5 * rng.random(len(t)) ** 6) * np.minimum(1, t * 20) * np.minimum(1, (d - t) * 30)
# the street
amb = filt(np.cumsum(rng.standard_normal(N)) * .002, 40, 800); amb /= np.abs(amb).max(); tt = np.arange(N) / SR; M0, M1 = TB + MONT0, TB + MONT0 + 1.75; quiet = ((tt > M0) & (tt < M1)) | ((tt > TC) & (tt < TD)); put(amb * np.where(quiet, 0, 1), 0, .05)
# his lines
for i, t in [(i, t if t < A else TD + t - A) for i, t in MAIN] + [(i, TB + t) for i, t in INSL] + [(7, TC + VO)]:
    x, _ = sf.read(f'{V}/{i}.wav'); put(x, t, 1.25 if i == 7 else 1.0)
# his song, for the burst and the run
song = np.concatenate([librosa.load(f'/home/user/Conduit/audio/vend-{k:02d}.mp3', sr=SR, mono=True)[0] for k in (6, 7)]); song /= np.abs(song).max()
def piece(t0, d): x = song[int(t0 * SR):int((t0 + d) * SR)].copy(); f = int(.01 * SR); x[:f] *= np.linspace(0, 1, f); x[-f:] *= np.linspace(1, 0, f); return x
put(piece(0, M1 - M0), M0, .5); put(piece(M1 - M0, C), TC, .45)
for k in range(3): put(boom(), M0 + k * 7 / 12, .9); put(burst(.5), M0 + k * 7 / 12, .3)
put(fizz(M1 - M0), M0, .12)
# the hydrants, one every fifth of a second, louder as they come up behind him
for k in range(14): put(burst(.9), TC + k * .2, .16 + .03 * k); put(boom(.6, 70), TC + k * .2, .18 + .03 * k)
put(fizz(C), TC, .1)
mix = np.tanh(mix * 1.1); mix /= np.abs(mix).max() * 1.06; sf.write(OUT, np.stack([mix, mix], 1), SR); print('sound', round(END, 3), 's; cuts at', round(TB, 3), round(TC, 3), round(TD, 3))
