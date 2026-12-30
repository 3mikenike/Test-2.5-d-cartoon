"""Story -> Hindi voices (free edge-tts), sound effects, one mixed track and src/timeline.json.
Only needed if you change the story; the rendered audio is already included."""
import asyncio, json, os, subprocess, wave
import numpy as np
import edge_tts
import imageio_ffmpeg

FF = imageio_ffmpeg.get_ffmpeg_exe()
FPS, SR = 24, 44100
ROOT = os.path.dirname(os.path.abspath(__file__))
VOICE = {
    "meena": ("hi-IN-SwaraNeural", "+7%", "+4Hz"),
    "rani": ("hi-IN-SwaraNeural", "+10%", "-12Hz"),
    "amma": ("hi-IN-SwaraNeural", "-3%", "-28Hz"),
    "baba": ("hi-IN-MadhurNeural", "-1%", "-18Hz"),
    "ramu": ("hi-IN-MadhurNeural", "+8%", "+6Hz"),
}

# line: (who, text, mood, gesture, origin)  origin "o" = from the SKILL.md script of the preview, "n" = added
def L(who, text, mood="neutral", g="explain", o="n"):
    return dict(who=who, text=text, mood=mood, g=g, origin=o)

SHOTS = []
def S(sc, cam="wide", lines=(), min=4.0, **kw):
    SHOTS.append(dict(scene=sc, cam=cam, lines=list(lines), min=min, **kw))

# 1 card
S("card", min=6)
# 2 winter yard: Amma and Baba walk in
S("yard", min=8, walk=True, push=True, lines=[L("baba", "सुनती हो, आज तो ठंड हड्डियों तक पहुँच रही है।", "sad", "chest")])
S("yard", "cu:amma", [L("amma", "हाँ जी, मेरे तो हाथ-पैर सुन्न हो गए हैं।", "sad", "chest")])
S("yard", "two", [L("baba", "इस ठंड में बाहर रहना अब हमारे बस का नहीं।", "sad"),
                  L("amma", "चलिए, बहू के घर चलते हैं। उनका घर बड़ा और गरम है।", "neutral")])
S("yard", "cu:baba", [L("baba", "हाँ, अपना ही घर है। वो मना थोड़े ही करेंगे।", "happy")])
S("yard", "wide", [L("amma", "भगवान करे, आज बहू का मन अच्छा हो।", "neutral", "chest")])
# 3 rich house
S("rich", "wide", [L("rani", "अरे! आप दोनों? इस वक़्त यहाँ कैसे?", "surprised", "raise")])
S("rich", "cu:baba", [L("baba", "बहू, बाहर बहुत ठंड है। कुछ दिन तुम्हारे यहाँ रह लें?", "sad")])
S("rich", "cu:rani", [L("rani", "रहेंगे? यहाँ? मेरा घर कोई धर्मशाला नहीं है!", "angry", "point")])
S("rich", "cu:amma", [L("amma", "बेटी, हम एक कोने में पड़े रहेंगे। किसी को तकलीफ़ नहीं देंगे।", "sad", "chest")])
S("rich", "wide", [L("rani", "कोना भी मुफ़्त नहीं आता। खाना, रज़ाई, लकड़ी, सब में पैसा लगता है।", "angry", "explain")])
S("rich", "cu:baba", [L("baba", "बस थोड़ी सी आग मिल जाती, तो हाथ सेंक लेते।", "sad")])
S("rich", "cu:rani", [L("rani", "आग भूल जाइए, लकड़ी महँगी आती है!", "angry", "point")])
S("rich", "two:amma,baba", [L("amma", "इतना कठोर मत बनो बहू, हम तुम्हारे अपने हैं।", "sad")])
S("rich", "wide", [L("rani", "अपने हैं, तो अपनों पर बोझ मत बनिए। दरवाज़ा उधर है।", "angry", "point")])
S("rich", "two:amma,baba", [L("baba", "चलो भाग्यवान। जहाँ आदर न हो, वहाँ रुकना ठीक नहीं।", "sad", "chest")])
S("rich", "cu:rani", min=4, mood={"rani": "angry"}, push=True)
# 4 out in the cold again
S("yard2", "wide", [L("amma", "अपने ही घर से निकाल दिया। अब हम कहाँ जाएँगे?", "sad", "raise")], min=5)
S("yard2", "two", [L("baba", "आज ठंड बहुत है, चलो बेटी के घर चलते हैं।", "neutral", o="o")])
S("yard2", "cu:amma", [L("amma", "पर मीना के पास तो ख़ुद कुछ नहीं है। हम उस पर बोझ कैसे बनें?", "sad", "chest")])
S("yard2", "cu:baba", [L("baba", "उसके पास पैसा कम है, पर दिल बहुत बड़ा है।", "happy", "chest")])
# 5 poor home, welcome
S("poor", "wide", [L("meena", "माँ, बाबा, आप आराम से बैठिए।", "happy", o="o")], min=6, push=True)
S("poor", "cu:ramu", [L("ramu", "आग के पास आइए, मैंने अभी सूखी लकड़ियाँ डाली हैं।", "happy")])
S("poor", "cu:meena", [L("meena", "आप दोनों तो ठंड से काँप रहे हैं। पहले हाथ सेंक लीजिए।", "sad")])
S("poor", "two:amma,baba", [L("baba", "बेटी, हम कुछ दिन यहीं रहेंगे।", "neutral", o="o")])
S("poor", "wide", [L("meena", "कुछ दिन क्यों बाबा? यह आपका ही घर है। जब तक चाहें, रहिए।", "happy", "raise")])
S("poor", "two:ramu,meena", [L("ramu", "जी बाबा, आपके आने से तो घर में रौनक आ गई।", "happy")])
S("poor", "cu:amma", [L("amma", "भगवान तुम दोनों को सुखी रखे।", "happy", "raise"),
                      L("amma", "पर बेटी, तुम्हारे घर में रज़ाई तो एक ही है।", "sad", "chest", "o")])
S("poor", "cu:meena", [L("meena", "तो क्या हुआ माँ? रज़ाई आप ओढ़िए, हमारे पास आग है।", "happy")])
S("poor", "cu:baba", [L("baba", "हमारी वजह से तुम दोनों ठिठुरो, यह तो ठीक नहीं।", "sad")])
S("poor", "wide", [L("ramu", "बाबा, बड़ों का आशीर्वाद ही सबसे गरम रज़ाई होता है।", "happy", "chest")])
# 6 floor meal, worry
S("floor", "wide", [L("ramu", "घर में राशन भी कम है, अब क्या करें?", "sad", o="o")], min=5, push=True)
S("floor", "cu:meena", [L("meena", "मेहमान भगवान होते हैं। कुछ इंतज़ाम हो जाएगा।", "neutral", "chest", "o")])
S("floor", "cu:ramu", [L("ramu", "डिब्बे में बस दो मुट्ठी आटा और थोड़ी सी दाल बची है।", "sad")])
S("floor", "wide", [L("meena", "तो पहले माँ और बाबा खाएँगे। हम पानी पीकर सो जाएँगे।", "happy")])
S("floor", "cu:ramu", [L("ramu", "तुम ठीक कहती हो। उनकी थाली ख़ाली नहीं रहनी चाहिए।", "neutral", "chest")])
S("floor", "wide", [L("ramu", "कल मैं शहर जाकर काम ढूँढूँगा।", "happy", o="o"),
                    L("meena", "हम मेहनत करेंगे, तो भगवान रास्ता ज़रूर दिखाएँगे।", "happy", "raise")])
# 7 night knock
S("night", "two:ramu,meena", [L("meena", "रात बहुत हो गई है। अब सो जाते हैं।", "neutral", "chest")])
S("door", min=4, knock=[0.6, 2.4], push=True)
S("night", "cu:ramu", [L("ramu", "इतनी रात गए, दरवाज़े पर कौन है?", "surprised", "raise")])
S("night", "cu:meena", [L("meena", "इस ठंड में कोई मुसीबत का मारा ही होगा। दरवाज़ा खोलिए।", "surprised")])
S("door", min=4, knock=[0.4, 1.9], push=True)
# 8 sunrise
S("sunrise", min=6, push=True)
# 9 morning: Rani at the poor home
S("morning", "wide", [L("meena", "अरे भाभी! आप इतनी सुबह, यहाँ?", "surprised", "raise")], min=5)
S("morning", "cu:rani", [L("rani", "मैं पूरी रात सो नहीं पाई, मीना।", "sad", "chest")])
S("morning", "cu:rani", [L("rani", "रज़ाइयाँ बहुत थीं, आग भी थी, पर घर काटने को दौड़ रहा था।", "sad")])
S("morning", "cu:amma", [L("amma", "आओ बहू, पहले आग के पास बैठो। तुम ठंड से काँप रही हो।", "happy")])
S("morning", "wide", [L("rani", "मैंने आपको ठंड में निकाल दिया, और आप मुझे आग के पास बुला रही हैं?", "surprised")])
S("morning", "cu:amma", [L("amma", "माँ का दरवाज़ा बच्चों के लिए कभी बंद नहीं होता।", "happy", "chest")])
S("morning", "two:amma,baba", [L("baba", "ग़लती सबसे होती है बेटी। उसे मान लेना ही बड़ी बात है।", "neutral")])
S("morning", "cu:rani", [L("rani", "मुझे अपने पैसे पर बहुत घमंड था। आज वो घमंड टूट गया।", "sad", "chest"),
                         L("rani", "मुझे माफ़ कर दीजिए।", "sad", "chest")])
S("morning", "cu:baba", [L("baba", "हमने तो तुम्हें कल ही माफ़ कर दिया था।", "happy", "raise")])
S("morning", "two:rani,meena", [L("rani", "मीना, तुम्हारे पास कम होकर भी कितना कुछ है।", "neutral")])
S("morning", "cu:meena", [L("meena", "भाभी, घर दीवारों से नहीं, अपनेपन से गरम होता है।", "happy", "chest")])
S("morning", "wide", [L("rani", "तो आज से मेरे घर का दरवाज़ा भी सबके लिए खुला रहेगा।", "happy", "raise")])
S("morning", "cu:ramu", [L("ramu", "यह हुई ना बात! आज सब साथ बैठकर खाना खाएँगे।", "happy", "raise")])
# 10 mansion, moral
S("mansion", "wide", [L("meena", "माँ, आज भाभी ने कितने प्यार से सबको बुलाया है।", "happy")], min=6, push=True)
S("mansion", "cu:amma", [L("amma", "हाँ बेटी, तुम्हारी सेवा ने उसका मन बदल दिया।", "happy")])
S("mansion", "cu:meena", [L("meena", "मैंने तो बस वही किया, जो आपने सिखाया था।", "happy", "chest")])
S("mansion", "wide", [L("amma", "जो दूसरों का सम्मान करता है, वही सच्चा अमीर है।", "happy", "raise", "o")], min=10, tail=4.0, push=True)


def decode(path):
    raw = subprocess.run([FF, "-v", "error", "-i", path, "-f", "f32le", "-ac", "1", "-ar", str(SR), "-"], capture_output=True, check=True).stdout
    return np.frombuffer(raw, np.float32).copy()

def trim(a):
    idx = np.where(np.abs(a) > 0.008)[0]
    return a[max(0, idx[0] - 800): idx[-1] + 2000] if len(idx) else a

async def tts():
    os.makedirs(f"{ROOT}/voice", exist_ok=True)
    jobs, n = [], 0
    sem = asyncio.Semaphore(4)
    async def one(line, path):
        v, r, p = VOICE[line["who"]]
        async with sem:
            for attempt in range(4):
                try:
                    await edge_tts.Communicate(line["text"], v, rate=r, pitch=p).save(path)
                    return
                except Exception:
                    if attempt == 3: raise
                    await asyncio.sleep(2)
    for s in SHOTS:
        for line in s["lines"]:
            line["file"] = f"voice/{n:03d}_{line['who']}.mp3"
            jobs.append(one(line, f"{ROOT}/{line['file']}"))
            n += 1
    await asyncio.gather(*jobs)

rng = np.random.default_rng(7)
def lowpass(x, k):
    c = np.cumsum(np.concatenate([np.zeros(k), x]))
    return ((c[k:] - c[:-k]) / k)[: len(x)]

def add(mix, a, at, gain=1.0):
    i = int(at * SR)
    n = min(len(a), len(mix) - i)
    if n > 0: mix[i:i + n] += a[:n] * gain

def wind(d):
    n = int(d * SR); t = np.arange(n) / SR
    w = lowpass(lowpass(rng.standard_normal(n), 60), 60) * 4
    w *= 0.6 + 0.4 * np.sin(t * 1.7) * np.sin(t * 0.53)
    return w * np.minimum(1, np.minimum(t, t[::-1]) * 2)

def crackle(d):
    n = int(d * SR)
    out = lowpass(rng.standard_normal(n), 200) * 0.5
    for i in rng.integers(0, n - 500, int(d * 9)):
        L_ = int(rng.integers(60, 400))
        out[i:i + L_] += rng.standard_normal(L_) * np.exp(-np.arange(L_) / (L_ / 5)) * rng.uniform(0.2, 1)
    return out

def knock():
    out = np.zeros(int(SR * 0.9))
    for k in range(3):
        t = np.arange(int(SR * 0.16)) / SR
        hit = (np.sin(2 * np.pi * 135 * t) + 0.5 * np.sin(2 * np.pi * 310 * t) + lowpass(rng.standard_normal(len(t)), 8)) * np.exp(-t * 34)
        add(out, hit, k * 0.24, 0.55)
    return out

def birds(d):
    out = np.zeros(int(d * SR))
    for k in range(int(d * 2.2)):
        at = rng.uniform(0, d - 0.3); f0 = rng.uniform(2600, 4200)
        for j in range(int(rng.integers(2, 5))):
            t = np.arange(int(SR * 0.07)) / SR
            add(out, np.sin(2 * np.pi * (f0 * t + 9000 * t * t)) * np.sin(np.pi * t / 0.07), at + j * 0.09, 0.3)
    return out

def music(d):
    """soft synthetic drone + slow pentatonic flute-like notes"""
    n = int(d * SR); t = np.arange(n) / SR
    out = sum(np.sin(2 * np.pi * f * t) * (0.5 + 0.5 * np.sin(2 * np.pi * r * t)) * g for f, r, g in [(130.8, .11, .5), (196.0, .07, .35), (261.6, .13, .15)])
    scale = [523.25, 587.33, 659.25, 783.99, 880.0]
    at, idx = 1.0, 2
    while at < d - 3:
        idx = int(np.clip(idx + rng.integers(-2, 3), 0, 4)); dur = float(rng.choice([1.2, 1.8, 2.4]))
        tt = np.arange(int(dur * SR)) / SR
        note = np.sin(2 * np.pi * scale[idx] * tt + 0.6 * np.sin(2 * np.pi * 5 * tt)) * np.minimum(1, tt * 6) * np.minimum(1, (dur - tt) * 2)
        add(out, note, at, 0.28)
        at += dur + float(rng.choice([0.0, 0.3, 1.2]))
    return out * np.minimum(1, np.minimum(t, t[::-1]) / 2)

def main():
    asyncio.run(tts())
    start = 0.0
    voices, shots = [], []
    for s in SHOTS:
        t, lines = 0.35, []
        if s.get("walk"): t = 2.6
        for line in s["lines"]:
            a = trim(decode(f"{ROOT}/{line['file']}"))
            d = len(a) / SR
            voices.append((start + t, a))
            hop = SR // FPS
            env = np.array([np.sqrt(np.mean(a[i:i + hop] ** 2)) for i in range(0, len(a), hop)])
            env = env / (np.percentile(env, 92) + 1e-6)
            mouth = [0 if e < 0.12 else 1 if e < 0.42 else 2 if e < 0.8 else 3 for e in env]
            lines.append(dict(line, start=round(t * FPS), dur=len(mouth), mouth=mouth))
            t += d + 0.32
        dur = max(s["min"], t + s.get("tail", 0.15))
        frames = round(dur * FPS)
        shots.append(dict(s, lines=lines, start=round(start * FPS), frames=frames))
        start += frames / FPS
    total = start
    mix = np.zeros(int(total * SR) + SR)
    for at, a in voices: add(mix, a, at, 0.95 / max(0.5, np.abs(a).max()) * 0.85)
    add(mix, music(total), 0, 0.035)
    for s in shots:
        at, d, sc = s["start"] / FPS, s["frames"] / FPS, s["scene"]
        if sc in ("yard", "yard2"): add(mix, wind(d), at, 0.16)
        if sc in ("poor", "floor", "night", "morning"): add(mix, crackle(d), at, 0.035)
        if sc in ("sunrise", "mansion"): add(mix, birds(d), at, 0.12)
        for k in s.get("knock", []): add(mix, knock(), at + k, 0.9)
    mix = np.tanh(mix[: int(total * SR)] * 1.05)
    os.makedirs(f"{ROOT}/public/audio", exist_ok=True)
    with wave.open(f"{ROOT}/mix.wav", "wb") as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR)
        w.writeframes((mix * 30000).astype(np.int16).tobytes())
    subprocess.run([FF, "-v", "error", "-y", "-i", f"{ROOT}/mix.wav", "-b:a", "160k", f"{ROOT}/public/audio/mix.mp3"], check=True)
    os.remove(f"{ROOT}/mix.wav")
    os.makedirs(f"{ROOT}/src", exist_ok=True)
    json.dump(dict(fps=FPS, total=round(total * FPS), shots=shots), open(f"{ROOT}/src/timeline.json", "w"), ensure_ascii=False)
    print(f"total {total:.1f}s, {len(shots)} shots, {len(voices)} lines, longest shot {max(s['frames'] for s in shots)/FPS:.1f}s, shortest {min(s['frames'] for s in shots)/FPS:.1f}s")

main()
