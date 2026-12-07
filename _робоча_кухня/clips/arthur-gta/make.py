# Combo Clips × ArthurTV "GTA Clips" (TikTok only, tag @arthurtvlive).
# Rules: original footage from his YouTube VODs only; no AI footage/narration (AI-assisted captions OK);
# coherent clip with beginning/middle/end; no duplicates.
# Layout 1080x1920: top = his webcam (cropped, blurred game behind), bottom = 1080x1080 game crop (no upscale).
# Our additions: short text hook (first ~3.5 s, on the seam — never over his face) + word-by-word captions.
import subprocess, os, json, sys, re
import numpy as np
from PIL import Image, ImageDraw, ImageFont
def src(slug):  # episode number is in the slug: ..._gta6-ep5-...
    n = re.search(r'-ep(\d+)-', slug).group(1); return f'src/ep{n}.mp4', f'src/ep{n}.webm'
OUT = '../../../КАНАЛ_5_COMBO_CLIPS/1_ГОТОВІ_ВІДЕО'
FONT = 'fonts/Rubik-Black.ttf'
CLIPS = [  # slug (with epN), start, end (s in that episode), hook lines, tag
    ('06_gta6-ep4-last-to-first', 5761.0, 5830.0, ['He was getting smoked…', 'then the final lap hit'], 'GTA VI', {'hud': True}),  # race position HUD is outside the game crop: show it
    ('07_gta6-ep4-jason-get-in-the-car', 6561.0, 6629.5, ['Cops behind you,', "partner won't get in"], 'GTA VI'),
    ('08_gta6-ep4-bulletproof-vest', 455.5, 513.2, ['He was on his way', 'to buy a bulletproof vest'], 'GTA VI'),
    ('09_gta6-ep4-open-top-car', 7455.0, 7524.0, ['"I specifically didn\'t', 'take the open top car"'], 'GTA VI'),
    ('10_gta6-ep5-dont-text-and-drive', 3254.0, 3308.5, ["Arthur's life lesson:", "don't text and drive"], 'GTA VI'),
    ('11_gta6-ep5-trash-talk-10-percent', 6243.0, 6303.0, ['Trash talking in 1st…', 'with 10% to go'], 'GTA VI', {'hud': (250, 200, 1645, 860)}),
    ('12_gta6-ep5-instant-karma', 4885.0, 4938.0, ['Instant karma', 'hits different in GTA 6'], 'GTA VI'),
    ('13_gta6-ep3-what-are-the-chances', 11079.5, 11145.0, ['Escaped every roadblock…', 'then THIS happened'], 'GTA VI', {'hud': (200, 110, 1715, 0)}),
    ('14_gta6-ep3-charging-rhinoceros', 4643.0, 4700.0, ['"Turning circle of', 'a charging rhinoceros"'], 'GTA VI'),
    ('15_gta6-ep3-wasnt-even-involved', 5990.0, 6043.5, ['Wanted by the cops', "for a crime he wasn't in"], 'GTA VI'),
    ('16_gta6-ep3-did-not-see-that-tree', 9163.0, 9219.0, ['"Smart" shortcut', 'around the outside…'], 'GTA VI'),
    ('17_gta6-ep2-someone-elses-perfume', 825.0, 872.0, ['"Why do you smell like', 'someone else\'s perfume?"'], 'GTA VI'),
    ('18_gta6-ep2-government-drone-fish', 18993.0, 19050.0, ['Some fish are', 'government surveillance drones'], 'GTA VI'),
    ('19_gta6-ep2-almost-threw-a-monitor', 2306.0, 2372.0, ['Wanted for ALMOST', 'throwing a monitor'], 'GTA VI', {'hud': (200, 110, 1715, 0)}),
    ('20_gta6-ep2-i-need-your-car', 12744.0, 12800.5, ['"I need your car!"', '…famous last words'], 'GTA VI'),
]
BAD = {'fuck': 'f*ck', 'fucking': 'f*cking', 'shit': 'sh*t', 'ass': 'a**', 'bloody': 'bloody'}

def hook_png(lines, tag, path, y0=760):
    W = 1080; F = ImageFont.truetype(FONT, 62); FT = ImageFont.truetype(FONT, 30)
    im = Image.new('RGBA', (W, 1920), (0, 0, 0, 0)); d = ImageDraw.Draw(im)
    bw = max(d.textlength(l, font=F) for l in lines) + 90; lh = 78; x0 = (W - bw) / 2; bh = lh * len(lines) + 44
    d.rounded_rectangle([x0 + 8, y0 + 10, x0 + bw + 8, y0 + bh + 10], 34, fill=(0, 0, 0, 120))
    d.rounded_rectangle([x0, y0, x0 + bw, y0 + bh], 34, fill=(255, 255, 255, 255))
    for i, l in enumerate(lines): d.text((W / 2, y0 + 22 + lh * i + lh / 2), l, font=F, fill=(15, 15, 25, 255), anchor='mm')
    tw = d.textlength(tag, font=FT) + 40; tx = W / 2 - tw / 2
    d.rounded_rectangle([tx, y0 - 26, tx + tw, y0 + 22], 24, fill=(255, 46, 136, 255))
    d.text((W / 2, y0 - 2), tag, font=FT, fill=(255, 255, 255, 255), anchor='mm')
    im.save(path)

def words_for(A, a, b, model):
    pcm = subprocess.run(['ffmpeg', '-v', 'error', '-ss', str(a), '-to', str(b), '-i', A, '-ac', '1', '-ar', '16000', '-f', 's16le', '-'], capture_output=True).stdout
    audio = np.frombuffer(pcm, np.int16).astype(np.float32) / 32768
    segs, _ = model.transcribe(audio, word_timestamps=True, vad_filter=True, language='en')
    return [(w.word.strip(), w.start, w.end) for s in segs for w in (s.words or []) if w.word.strip()]

def clean(w):
    core = re.sub(r'[^\w\']', '', w).lower()
    if core in BAD: w = re.sub(core, BAD[core], w, flags=re.I)
    return w.upper()

def ass_time(t):
    t = max(t, 0); return f'{int(t // 3600)}:{int(t % 3600 // 60):02}:{t % 60:05.2f}'

def make_ass(words, path, hook_end):
    hdr = """[Script Info]
ScriptType: v4.00+
PlayResX: 1080
PlayResY: 1920

[V4+ Styles]
Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding
Style: C,Rubik Light Black,78,&H00FFFFFF,&H00FFFFFF,&H00000000,&H80000000,0,0,0,0,100,100,0,0,1,7,3,5,60,140,0,1

[Events]
Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text
"""
    # chunks of up to 3 words, break on pauses / sentence ends
    chunks, cur = [], []
    for w in words:
        if cur and (len(cur) == 3 or w[1] - cur[-1][2] > 0.6 or cur[-1][0][-1:] in '.?!'): chunks.append(cur); cur = []
        cur.append(w)
    if cur: chunks.append(cur)
    ev = []
    for ci, ch in enumerate(chunks):
        end_all = min(ch[-1][2] + 0.4, chunks[ci + 1][0][1] if ci + 1 < len(chunks) else 1e9)
        for k, w in enumerate(ch):
            st = w[1]; en = ch[k + 1][1] if k + 1 < len(ch) else end_all
            if en <= st: continue
            txt = ' '.join(('{\\c&H00E5FF&}' + clean(x[0]) + '{\\c&HFFFFFF&}') if j == k else clean(x[0]) for j, x in enumerate(ch))
            y = 1400
            ev.append(f'Dialogue: 0,{ass_time(st)},{ass_time(en)},C,,0,0,0,,{{\\pos(540,{y})}}{txt}')
    open(path, 'w').write(hdr + '\n'.join(ev) + '\n')

if __name__ == '__main__':
    from faster_whisper import WhisperModel
    model = WhisperModel('small.en', device='cpu', compute_type='int8', cpu_threads=os.cpu_count())
    os.makedirs(OUT, exist_ok=True); os.makedirs('work', exist_ok=True)
    only = sys.argv[1:]
    for slug, a, b, lines, tag, *opt in CLIPS:
        o = opt[0] if opt else {}
        V, A = src(slug)
        if only and not any(o in slug for o in only): continue
        wj = f'work/{slug}.words.json'
        if not os.path.exists(wj): json.dump(words_for(src(slug)[1], a, b, model), open(wj, 'w'))
        words = json.load(open(wj))
        open(f'work/{slug}.txt', 'w').write(' '.join(w[0] for w in words))
        make_ass(words, f'work/{slug}.ass', 3.6)
        png = f'work/{slug}_hook.png'; hook_png(lines, tag, png)
        dur = b - a
        GAME = ("[s3]crop=1080:1080:600:0[game];" if not o.get('hud') else
                "[s3]split[s3a][s3b];[s3a]crop=1080:1080:600:0[g0];[s3b]crop=%d:%d:%d:%d,scale=iw*1.4:ih*1.4[hud];[g0][hud]overlay=30:160[game];" % (o['hud'] if isinstance(o.get('hud'), tuple) else (180, 200, 1720, 860)))
        fc = ("[0:v]split=3[s1][s2][s3];"
              "[s1]crop=1920:1080:0:0,scale=1080:840:force_original_aspect_ratio=increase,crop=1080:840,boxblur=20:2,eq=brightness=-0.12[bg];"
              "[s2]crop=420:440:0:360,scale=-2:840[cam];") + GAME + (
              "color=black:s=1080x1920:r=30[base];"
              "[base][bg]overlay=0:0:shortest=1[t1];[t1][cam]overlay=(1080-w)/2:0[t2];[t2][game]overlay=0:840[t3];"
              "[2:v]format=rgba,fade=in:st=0:d=0.25:alpha=1,fade=out:st=3.3:d=0.3:alpha=1[h];"
              f"[t3][h]overlay=0:0:shortest=1,ass=work/{slug}.ass:fontsdir=fonts,format=yuv420p[o]")
        out = f'{OUT}/{slug}.mp4'
        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-ss', str(a), '-t', str(dur), '-i', V, '-ss', str(a), '-t', str(dur), '-i', A,
                        '-loop', '1', '-t', str(dur), '-i', png, '-filter_complex', fc, '-map', '[o]', '-map', '1:a',
                        '-c:v', 'libx264', '-preset', 'medium', '-crf', '19', '-r', '30', '-c:a', 'aac', '-b:a', '192k',
                        '-af', 'loudnorm=I=-14:TP=-1.5:LRA=11', '-movflags', '+faststart', out], check=True)
        print(slug, round(dur, 1), 's'); sys.stdout.flush()
