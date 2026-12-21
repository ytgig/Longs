# Long-form mix: the user's voice (never touched) + our SFX/stinger bus, kept clearly UNDER the voice.
# User rule (2026-12-21): SFX must be quieter than the voice; in the v1/v2 look test they covered the narration.
#
# What it enforces
#   1. Bus level: while the voice talks, the SFX bus (short-term loudness) sits >= SPEECH_GAP_LU below the voice.
#      In gaps (pauses, title cards, impacts) the bus may come up, but its peaks stay <= voice peak - PEAK_GAP_DB.
#   2. Ducking: an extra DUCK_DB under every spoken word (voice envelope, ~120 ms attack/release).
#   3. A soft ceiling on the bus (tanh) so one hit can never jump over the voice.
#   4. Master: the voice keeps its level; the whole mix is gained to TARGET_LUFS only if that doesn't touch the voice's
#      relation to the SFX (one gain for everything), with a true-peak guard.
import json
import numpy as np
from dsp import SR, integrated, true_peak

SPEECH_GAP_LU = 10.0    # SFX bus this many LU below the voice while it speaks (before ducking)
PEAK_GAP_DB = 6.0       # any SFX peak at least this far below the voice peak
DUCK_DB = -8.0          # extra dip under speech -> ~18 dB voice-over-SFX while talking
SMOOTH_S = 0.12         # envelope smoothing
TARGET_LUFS = -14.0     # YouTube reference
CEIL_DBTP = -1.0

def _env_track(env_frames, n, fps=30):
    """per-sample voice activity 0..1 from a per-frame RMS envelope (normalised to its max)"""
    env = np.asarray(env_frames, float)
    idx = np.clip((np.arange(n) / SR * fps).astype(int), 0, len(env) - 1)
    e = np.where(np.arange(n) / SR < len(env) / fps, env[idx], 0.0)
    k = max(1, int(SMOOTH_S * SR)); e = np.convolve(e, np.ones(k) / k, mode="same")
    return np.clip(e / 0.15, 0, 1)

def _rms_db(x):
    return 20 * np.log10(np.sqrt(np.mean(x ** 2)) + 1e-12)

def mix(voice, bus, env_frames, fps=30, report=None):
    """voice: mono or (2,n) float; bus: (2,n) SFX/stingers; env_frames: per-frame voice envelope. Returns (2,n) mix."""
    v = voice if voice.ndim == 2 else np.stack([voice, voice])
    n = max(v.shape[1], bus.shape[1])
    V = np.zeros((2, n)); V[:, :v.shape[1]] = v
    B = np.zeros((2, n)); B[:, :bus.shape[1]] = bus
    act = _env_track(env_frames, n, fps)
    speaking = act > 0.3
    # 1) level the bus against the voice where the voice speaks
    if speaking.any() and np.any(B[:, speaking]):
        gap = _rms_db(V[:, speaking]) - _rms_db(B[:, speaking])
        if gap < SPEECH_GAP_LU:
            B *= 10 ** (-(SPEECH_GAP_LU - gap) / 20)
    # 2) duck under words
    B *= (10 ** (DUCK_DB * act / 20))[None, :]
    # 3) soft ceiling: bus peaks <= voice peak - PEAK_GAP_DB
    vpk = np.max(np.abs(V)) + 1e-9
    ceil = vpk * 10 ** (-PEAK_GAP_DB / 20)
    B = ceil * np.tanh(B / ceil)
    out = V + B
    # 4) one master gain toward TARGET_LUFS, guarded by true peak
    try:
        g = TARGET_LUFS - integrated(out)
        tp = true_peak(out) + g
        if tp > CEIL_DBTP: g -= tp - CEIL_DBTP
        out *= 10 ** (g / 20)
    except Exception:
        pk = np.max(np.abs(out))
        if pk > 0.89: out *= 0.89 / pk
    if report is not None:
        sp = speaking[:out.shape[1]]
        report.update({"voice_vs_sfx_while_speaking_dB": round(_rms_db(V[:, sp]) - _rms_db(B[:, sp]), 1) if sp.any() else None,
                       "sfx_peak_below_voice_peak_dB": round(20 * np.log10(vpk / (np.max(np.abs(B)) + 1e-12)), 1)})
    return out
