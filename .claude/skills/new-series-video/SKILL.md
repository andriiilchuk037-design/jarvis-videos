---
name: new-series-video
description: Make the next episode of the "Стиль" TikTok series (9:16, Russian text + Russian voiceover) in the established v2 format. Use when the user asks for a new series video, a new how-to video, or to change an existing one.
---

# Нова серія «Стиль» — швидкий рецепт

## 0. Підготовка (2 хв)
```bash
bash scripts/get-voice.sh                       # piper + голоси dmitri/irina у ./voices
cp -r kak-pogladit-rubashku <nova-papka> && rm -rf <nova-papka>/out   # tar, якщо немає cp -r: rsync відсутній
```
Скіл `animation-studio` (plugin) — довідка рушія, якщо треба нова функція.

## 1. Сценарій → `score.js`
- Тему бери з `plan.md` (перший ⬜ → 🔧; наприкінці ✅ + шлях до mp4, закомітити план разом з відео).
- **v3, ≥ 61 с** (TikTok Creator Rewards — лише > 1 хв): 120 BPM, offset 0.5. Вступ 2 такти, **6 кроків × 4 такти (8 с)**, фінал 4 такти:
  `STEP_BARS=4`, `B(i)=2+i*4`, `OUTRO=B(6)=26`, `DURATION=T(OUTRO+4)+1.8` ≈ 61.8 с. Плашка етапів — 5–7 пунктів.
- Кожен крок (8 с): фраза A → `m1 = T(bar+1, 2)` → фраза B → `m2 = T(bar+3, 0)` → коротка порада/«лайфхак» (фраза C) на останньому такті.
- Старі відео (42 с, v2): `STEP_BARS=3`, `m1 = T(bar+1, 0)`, `m2 = T(bar+2, 1..2)`.
- ElevenLabs: відео 61 с ≈ 800–900 символів. 2 відео/день ≈ 50k/міс > Starter (40k) — стеж за `GET /v1/user/subscription`; якщо ліміт кінчається, скажи користувачці (Creator-тариф) або тимчасово Piper.
- `STAGES` — плашка етапів знизу (Старт → … → Готово), `step.stage` — індекс.
- Озвучка `vo`: фраза A з `st.t + 0.15..0.25`, фраза B з `m1 + 0.6`. **Ключове слово («налево», «к центру») має закінчуватись у момент приземлення руху.**
- Спершу заміряй довжини фраз:
  `echo "текст" | PATH=$PWD/bin:$PATH piper --model voices/ru_RU-dmitri-medium.onnx --output_file /tmp/x.wav`
  Фраза ≤ ~3 с на третину кроку (ElevenLabs Charlie говорить повільніше за Piper — міряй реальну озвучку в out/voice.json). Після `node song.js` перевір `out/voice.json` (t/end кожної фрази) — без накладань.

## 2. Звук → `song.js` (копія з попередньої серії)
- `bin/piper` в PATH; `PIPER_MODEL=elevenlabs:IKne3meq5aSn9XLyUdCD` → голос Charlie через `bin/eleven`, `MIX.duck(..., depth 0.62)`.
- Удари на початку кроків — на окремій шині `hits` (не дакається), інакше `verify` дає +33 мс.
- Кожен рух/дія = нота маримби (пентатоніка), гліссандо-шум на час руху.
- Затухання аудіо `DURATION - 0.7`, фільм `fadeOut: 0.8` — щоб не з'їдало останнє «Подписывайся!».
- Рівні: `STEMS=1 node song.js && node engine/tools/levels.js out/music.wav out/stem-*.wav` — голос ≈ -17 dB RMS, маримба ≈ -25.

## 3. Картинка → `film.js`
- Розкладка 1080×1920: номер кроку y300, заголовок y410 (Rubik 900, `fit`), картка `CARD {y:495,h:610}`, підпис `CAP_Y 1205`, плашка `BAR_Y 1400`.
- Рух зрозумілий, коли є: пунктирна стрілка-підказка за 0.9 с → плавний рух по дузі (`bez`/`glideU`) → слід → мітка, що їде за предметом («← поверх»).
- Не накладай елементи: те, що вже не потрібне, ховай (`popK` / згасання) перед появою наступного.
- `ease` не має `inOutSine` — використовуй `sineIO`.
- Кирилиця: тільки Rubik з `fonts/` (Inter у рушії без кирилиці).

## 4. Перевірка і рендер
```bash
node engine/render.js sheet 0 <DUR> 25 5        # огляд усього фільму
node engine/render.js stills 9.5 12 ...          # крупно ключові моменти (crop через ffmpeg)
node song.js && node engine/render.js video      # ~2 хв, у фоні
node engine/render.js mux && node engine/render.js verify   # має бути ✓ in sync
```
Якщо `verify` ✗ лише по звуку на маркері кроку — дивись, чи не дакається удар; якщо тільки голос → зсунь фразу.
Готовий mp4 → `videos/`, онови README, коміт, `git push` (remote origin уже налаштований).

## 5. Обкладинка (обов'язково для кожного відео)
```bash
node covers/make-cover.js --out covers/<папка>.png --title1 "КАК ЗАВЯЗАТЬ" --title2 "ГАЛСТУК" --rubric "Стиль" \
  --pill "за 6 шагов" --video <папка>/out/<папка>.mp4 --at <момент фінального результату, напр. останній крок + 1 с> \
  [--bg "<колір кроку>" --bg2 "<світліший>"]
```
- title1 = дієслово («КАК ПОМЕНЯТЬ»), title2 = 1–2 слова предмета великими (≤ 10 літер, інакше дріб). pill — коротка «вигода» (≤ 16 символів).
- Відкрий PNG і подивись: у картці має бути ГОТОВИЙ результат, без підписів-стрілок, що обрізані. Якщо кадр невдалий — інший `--at`.
- Колір фону — чергуй за рубрикою: Стиль #F07C4F, Дом #9ED8B3, Кухня #F7D64A, Ремонт #F1D19A, Деньги #B8A6F2, Здоровье #F4A7B9, Жизнь #9CC9F0.
- `--papa` — тільки коли користувачка скаже. Обкладинку надсилай разом із mp4.

## Користувачка
Пише українською — відповідай українською, коротко. Відео — російською. Голос: ElevenLabs Charlie, налаштування з обраного зразка (stability 0.45, style 0.35, speed 1.0); після зміни налаштувань `rm -rf out/.vo-cache`, інакше лишиться старий голос; фрази з ElevenLabs довші за Piper — після `node song.js` перевір, що ключове слово не запізнюється до приземлення більше ніж на ~0.15 с. Любить пастельний стиль референсу, плашку етапів знизу, маскота.
