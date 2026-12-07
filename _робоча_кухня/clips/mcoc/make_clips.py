# Combo Clips × MCOC (BloxClips): approved clip + our own on-screen text hook, original audio untouched.
# Rules (guide): English, hook on every video, MCOC named, 9:16, >=30 s for Shorts, no voiceover, no PvP, no made-up facts.
import subprocess, os
from PIL import Image, ImageDraw, ImageFont
FONT = '../../zero-to-town-s1e02/fonts/rubik-latin-900-normal.woff2'
OUT = '../../../КАНАЛ_5_COMBO_CLIPS/1_ГОТОВІ_ВІДЕО'
CLIPS = [
    ('01_mcoc-original-hero', 'var_MCOCOriginal', ['This Marvel hero', "wasn't born in the comics"], 'MCOC ORIGINAL'),
    ('02_mcoc-since-2014', 'var_Nostalgia', ['Playing MCOC since 2014?', 'This one is for you'], 'NOSTALGIA'),
    ('03_mcoc-5-surprise-champions', 'var_Top5', ['How many of these', 'did you know were in MCOC?'], 'FUN FACTS'),
    ('04_mcoc-another-doctor-doom', 'live_MCUDoomReveal', ['Another Doctor Doom?!', 'MCOC did it again'], 'NEW CHAMPION', {'end': 4.0}),  # streamer cam appears later: hook only while the intro plays
    ('05_mcoc-that-pull-feeling', 'ugc_MetalSonic1', ['Every MCOC player', 'knows this feeling'], 'RELATABLE', {'y': 566, 'minw': 940, 'end': 4.5}),  # below the webcam face, over the clip's own caption
]
def card(lines, tag, path):
    W, H = 1080, 1920
    im = Image.new('RGBA', (W, H), (0, 0, 0, 0)); d = ImageDraw.Draw(im)
    f = ImageFont.truetype(FONT.replace('.woff2', '.ttf'), 62) if os.path.exists(FONT.replace('.woff2', '.ttf')) else None
    return im, d, f
def ttf():
    # Pillow can't read woff2: convert once with fontTools
    p = '/tmp/rubik900.ttf'
    if not os.path.exists(p):
        from fontTools.ttLib import TTFont
        t = TTFont(FONT); t.flavor = None; t.save(p)
    return p
def hook_png(lines, tag, path, y0=200, minw=0):
    W = 1080; F = ImageFont.truetype(ttf(), 64); FT = ImageFont.truetype(ttf(), 30)
    im = Image.new('RGBA', (W, 1920), (0, 0, 0, 0)); d = ImageDraw.Draw(im)
    widths = [d.textlength(l, font=F) for l in lines]; bw = max(max(widths) + 90, minw); lh = 80
    x0 = (W - bw) / 2; bh = lh * len(lines) + 50
    d.rounded_rectangle([x0 + 8, y0 + 10, x0 + bw + 8, y0 + bh + 10], 34, fill=(0, 0, 0, 120))
    d.rounded_rectangle([x0, y0, x0 + bw, y0 + bh], 34, fill=(255, 255, 255, 255))
    for i, l in enumerate(lines): d.text((W / 2, y0 + 25 + lh * i + lh / 2), l, font=F, fill=(15, 15, 25, 255), anchor='mm')
    tw = d.textlength(tag, font=FT) + 40; tx = W / 2 - tw / 2
    d.rounded_rectangle([tx, y0 - 26, tx + tw, y0 + 22], 24, fill=(255, 46, 136, 255))
    d.text((W / 2, y0 - 2), tag, font=FT, fill=(255, 255, 255, 255), anchor='mm')
    im.save(path)
os.makedirs(OUT, exist_ok=True); os.makedirs('hooks', exist_ok=True)
for slug, src, lines, tag, *opt in CLIPS:
    o = opt[0] if opt else {}
    png = f'hooks/{slug}.png'; hook_png(lines, tag, png, o.get('y', 200), o.get('minw', 0))
    fade = f",fade=out:st={o['end'] - 0.3}:d=0.3:alpha=1" if 'end' in o else ''
    out = f'{OUT}/{slug}.mp4'
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', f'src/{src}.mp4', '-loop', '1', '-i', png,
        '-filter_complex', "[0:v]scale=1080:1920:force_original_aspect_ratio=decrease,pad=1080:1920:(ow-iw)/2:(oh-ih)/2,setsar=1[v];[1:v]format=rgba,fade=in:st=0:d=0.25:alpha=1" + fade + "[h];[v][h]overlay=0:0:shortest=1,format=yuv420p[o]",
        '-map', '[o]', '-map', '0:a?', '-c:v', 'libx264', '-preset', 'medium', '-crf', '18', '-r', '30', '-c:a', 'aac', '-b:a', '192k', '-movflags', '+faststart', out], check=True)
    dur = subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', out], capture_output=True, text=True).stdout.strip()
    print(slug, dur)
