# Synthesized sound for the Seans Bird film (24 s, numpy, no stock audio).
# Typing ticks while the prompt is typed, key clicks while the agent codes,
# a whoosh into the gameplay, a soft pop on each scored pipe, a chime at the
# CTA, and a final chime under the end card. Two-pass loudnorm to -14 LUFS
# happens in assemble.sh.
import numpy as np

SR = 48000
DUR = 25.0
t = np.arange(int(SR * DUR)) / SR
mix = np.zeros_like(t)

def add(start, dur, sig):
    i0 = int(start * SR)
    i1 = min(len(mix), i0 + len(sig))
    mix[i0:i1] += sig[:i1 - i0]

def tick(f=1800, dur=0.05, gain=0.25):
    n = int(dur * SR)
    tt = np.arange(n) / SR
    return gain * np.sin(2 * np.pi * f * tt) * np.exp(-tt * 90)

def pop(f0=600, f1=1200, dur=0.12, gain=0.3):
    n = int(dur * SR)
    tt = np.arange(n) / SR
    f = np.linspace(f0, f1, n)
    return gain * np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-tt * 25)

def chime(freqs=(880, 1320), dur=0.9, gain=0.22):
    n = int(dur * SR)
    tt = np.arange(n) / SR
    out = np.zeros(n)
    for f in freqs:
        out += np.sin(2 * np.pi * f * tt) * np.exp(-tt * 4)
    return gain * out / len(freqs)

def whoosh(dur=0.6, gain=0.18):
    n = int(dur * SR)
    tt = np.arange(n) / SR
    noise = np.random.default_rng(7).normal(0, 1, n)
    env = np.sin(np.pi * tt / dur) ** 2
    # simple low-pass by cumulative average
    k = np.ones(64) / 64
    smooth = np.convolve(noise, k, mode='same')
    return gain * smooth * env

# typing ticks, prompt scene 0.5-4.8s
for i in range(18):
    add(0.6 + i * 0.23, 0.05, tick(1500 + (i % 5) * 120))
# key clicks, agent scene 5.4-11.8s
for i in range(12):
    add(5.6 + i * 0.52, 0.05, tick(2200, gain=0.2))
# whoosh into gameplay at 12s
add(11.8, 0.6, whoosh())
# score pops: deterministic pipe-pass times from the film sim
# (verified by probe: events at these gameplay seconds -> film seconds)
for gt in [2.87, 4.55, 6.23, 7.92]:
    add(12 + gt, 0.12, pop())
# CTA chime at 19s, final chime at 21.5s
add(19.0, 0.9, chime())
add(21.5, 1.2, chime((660, 990), dur=1.2, gain=0.18))

# normalize to -3 dBFS peak, write 16-bit wav
peak = np.max(np.abs(mix))
mix = mix / peak * 0.7
import wave
with wave.open('mix.wav', 'wb') as w:
    w.setnchannels(1)
    w.setsampwidth(2)
    w.setframerate(SR)
    w.writeframes((mix * 32767).astype(np.int16).tobytes())
print('mix.wav written, peak', round(float(peak), 3))
