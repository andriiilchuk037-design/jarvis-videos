---
name: new-series-video
description: Make the next episode for the "Dad Can Do It!" channel (9:16, ENGLISH on-screen text + English voiceover) in the established v3 format. Use when the user asks for a new series video, a new how-to video, or to change an existing one.
---

# Нове відео «Dad Can Do It!» — швидкий рецепт

**Нумерація готових файлів:** `NN_<slug>` у `КАНАЛ_1_DAD_CAN_DO_IT/1_ГОТОВІ_ВІДЕО/`, `КАНАЛ_1_DAD_CAN_DO_IT/2_ОБКЛАДИНКИ/`, `КАНАЛ_1_DAD_CAN_DO_IT/3_ТЕКСТИ_ДЛЯ_ПУБЛІКАЦІЇ/`, де NN = номер рядка в КАНАЛ_1_DAD_CAN_DO_IT/ПЛАН_ВІДЕО.md двома цифрами (06_how-to-fry-the-perfect-egg.mp4). Папка в `_робоча_кухня/` — без номера.

**Мова відео — англійська** (з 2026-12-03; російські версії — в `КАНАЛ_1_DAD_CAN_DO_IT/0_АРХІВ_РОСІЙСЬКОЮ/`). Назви папок/файлів — англійські slug-и: `how-to-change-a-light-bulb`.

## 0. Підготовка (2 хв)
```bash
cd _робоча_кухня                                # уся технічна частина тут (корінь репо — лише готові матеріали)
mkdir <slug> && (cd how-to-sew-on-a-button && tar cf - --exclude=out .) | (cd <slug> && tar xf -)   # основа — найновіше відео (v3 + v4-фішки)
# bash scripts/get-voice.sh — лише якщо потрібен запасний голос Piper
```
Скіл `animation-studio` (plugin) — довідка рушія, якщо треба нова функція.

## v4-фішки утримання (з аналітики YouTube 05.12: 63% гортали в перші 2 с) — ОБОВ'ЯЗКОВО
- **Перші 1.5 с — готовий результат**: `scenePreview` малює `sceneOutro(ctx, outro+2.0+t*0.8, true)` (без «Done!» і кнопки) + великий `PROMISE` ('In 1 minute') + пілюля «Watch how ▾» на T(0,1). Хук з'являється на `PREVIEW_END = T(0,2)`.
  Тому фінальна сцена має красиво показувати результат (предмет + 2 чипи-переваги) вже на outro+2 с.
- Перша фраза VO — обіцянка результату: «Here's how to … — in one minute.» (≤ 3.5 с).
- Над заголовком кроку — пілюля «STEP n / 6» (у `stepHeader`).
- Картка легко гойдається (у `card()`), щоб у паузах був рух.
- Фінал: напис «What should Dad teach next? Comment!» і VO «What should I teach you next? Comment — and subscribe!» (на ev.subscribe + 0.3).

## 1. Сценарій → `score.js`
- Тему бери з `КАНАЛ_1_DAD_CAN_DO_IT/ПЛАН_ВІДЕО.md` (перший ⬜ → 🔧; наприкінці ✅ + шлях до mp4, закомітити план разом з відео).
- **v3, ≥ 61 с** (TikTok Creator Rewards — лише > 1 хв): 120 BPM, offset 0.5. Вступ 2 такти, **6 кроків × 4 такти (8 с)**, фінал 4 такти:
  `STEP_BARS=4`, `B(i)=2+i*4`, `OUTRO=B(6)=26`, `DURATION=T(OUTRO+4)+1.8` ≈ 61.8 с. Плашка етапів — 5–7 пунктів.
- Кожен крок (8 с): фраза A → `m1 = T(bar+1, 2)` → фраза B → `m2 = T(bar+3, 0)` → коротка порада/«лайфхак» (фраза C) на останньому такті.
- Старі відео (42 с, v2): `STEP_BARS=3`, `m1 = T(bar+1, 0)`, `m2 = T(bar+2, 1..2)`.
- ElevenLabs: відео 61 с ≈ 800–900 символів. 2 відео/день ≈ 50k/міс > Starter (40k) — стеж за `GET /v1/user/subscription`; якщо ліміт кінчається, скажи користувачці (Creator-тариф) або тимчасово Piper.
- `STAGES` — плашка етапів знизу (Start → … → Done), `step.stage` — індекс. Заголовки кроків — 1–3 слова англійською.
- Озвучка `vo` (англійською, проста розмовна мова, 2-га особа «you»): фраза A з `st.t + 0.15..0.25`, фраза B з `m1 + 0.6`. **Ключове слово («to the left», «to the center») має закінчуватись у момент приземлення руху.**
- Міри — зрозумілі всім: «12 in» / «30 cm», «400 °F / 200 °C» (у VO — щось одне, коротко).
- Спершу заміряй довжини фраз:
  (Piper-англійська модель не завантажена — міряй одразу через ElevenLabs: `node song.js`, дивись out/voice.json.)
  Фраза ≤ ~3 с на третину кроку (ElevenLabs Charlie говорить повільніше за Piper — міряй реальну озвучку в out/voice.json). Після `node song.js` перевір `out/voice.json` (t/end кожної фрази) — без накладань.

## 2. Звук → `song.js` (копія з попередньої серії)
- `bin/piper` в PATH; `PIPER_MODEL=elevenlabs:IKne3meq5aSn9XLyUdCD` → голос Charlie через `bin/eleven`, `MIX.duck(..., depth 0.62)`.
- Удари на початку кроків — на окремій шині `hits` (не дакається), інакше `verify` дає +33 мс.
- Кожен рух/дія = нота маримби (пентатоніка), гліссандо-шум на час руху.
- Затухання аудіо `DURATION - 0.7`, фільм `fadeOut: 0.8` — щоб не з'їдало останнє «Subscribe!».
- Рівні: `STEMS=1 node song.js && node engine/tools/levels.js out/music.wav out/stem-*.wav` — голос ≈ -17 dB RMS, маримба ≈ -25.

## 3. Картинка → `film.js`
- Розкладка 1080×1920: номер кроку y300, заголовок y410 (Rubik 900, `fit`), картка `CARD {y:495,h:610}`, підпис `CAP_Y 1205`, плашка `BAR_Y 1400`.
- Рух зрозумілий, коли є: пунктирна стрілка-підказка за 0.9 с → плавний рух по дузі (`bez`/`glideU`) → слід → мітка, що їде за предметом («← over»).
- Не накладай елементи: те, що вже не потрібне, ховай (`popK` / згасання) перед появою наступного.
- `ease` не має `inOutSine` — використовуй `sineIO`.
- Шрифт: Rubik з `fonts/`. Хук: «STYLE · PART N» (рубрика англ.), «How to <verb> a» + велике слово предмета, пілюля «in 6 steps»; фінал «Done!», кнопка «Subscribe» → «Subscribed».

## 4. Перевірка і рендер
```bash
node engine/render.js sheet 0 <DUR> 25 5        # огляд усього фільму
node engine/render.js stills 9.5 12 ...          # крупно ключові моменти (crop через ffmpeg)
node song.js && node engine/render.js video      # ~2 хв, у фоні
node engine/render.js mux && node engine/render.js verify   # має бути ✓ in sync
```
Якщо `verify` ✗ лише по звуку на маркері кроку — дивись, чи не дакається удар; якщо тільки голос → зсунь фразу.
Субтитри: `python3 _робоча_кухня/scripts/make-srt.py _робоча_кухня/<slug> КАНАЛ_1_DAD_CAN_DO_IT/3_ТЕКСТИ_ДЛЯ_ПУБЛІКАЦІЇ/NN_<slug>.srt` (для YouTube Studio → Subtitles).
Готовий mp4 → `КАНАЛ_1_DAD_CAN_DO_IT/1_ГОТОВІ_ВІДЕО/NN_<slug>.mp4` додай рядок у таблицю «Готові відео» в `КАНАЛ_1_DAD_CAN_DO_IT/README.md` (відео + обкладинка + тексти), коміт, `git push` (remote origin уже налаштований).

## 5. Обкладинка (обов'язково для кожного відео)
```bash
node _робоча_кухня/covers/make-cover.js --out КАНАЛ_1_DAD_CAN_DO_IT/2_ОБКЛАДИНКИ/NN_<slug>.png --title1 "HOW  TO  TIE  A" --title2 "TIE" --rubric "Style" \
  --pill "in 6 steps" --video _робоча_кухня/<папка>/out/<папка>.mp4 --at <момент фінального результату, напр. останній крок + 1 с> \
  [--bg "<колір кроку>" --bg2 "<світліший>"]
```
- title1 = «HOW  TO  CHANGE  A» (подвійні пробіли між словами — інакше обведені літери злипаються), title2 = 1–2 слова предмета великими (≤ 10 літер, інакше дріб). pill — коротка «вигода» (≤ 16 символів). Плашка зверху за замовчуванням «DAD CAN DO IT! · <RUBRIC>».
- Відкрий PNG і подивись: у картці має бути ГОТОВИЙ результат, без підписів-стрілок, що обрізані. Якщо кадр невдалий — інший `--at`.
- Колір фону — чергуй за рубрикою: Style #F07C4F, Home #9ED8B3, Kitchen #F7D64A, Fix it #F1D19A, Money #B8A6F2, Health #F4A7B9, Life #9CC9F0.
- `--papa` — тільки коли користувачка скаже. Обкладинку надсилай разом із mp4.

## 6. Тексти для публікації → `КАНАЛ_1_DAD_CAN_DO_IT/3_ТЕКСТИ_ДЛЯ_ПУБЛІКАЦІЇ/NN_<slug>.md` (обов'язково)
Зразок: `КАНАЛ_1_DAD_CAN_DO_IT/3_ТЕКСТИ_ДЛЯ_ПУБЛІКАЦІЇ/how-to-tie-a-tie.md`. Усе англійською (заголовки розділів можна лишити).
- **YouTube:** назва ≤ 100 символів (ключова фраза «How to …» на початку + вигода + емодзі + `#shorts`); опис — кроки списком з відео, рядок про канал
  («Dad Can Do It! — everything a dad would teach you, step by step. New videos every day 🧡»), 6–8 хештегів; теги через кому (10–12, пошукові фрази);
  рядки «Subtitles: upload <slug>.srt» і «Audience: No, it's not made for kids».
- **TikTok:** підпис 1–2 рядки + заклик «save this» + «Dad can do it — and so can you 🧡», 8–10 хештегів (тема, рубрика, #dadcandoit, #howto, #learnontiktok, #fyp).
- Тільки правда з відео, без кліктбейту і обіцянок, яких у відео немає. Надсилай файл разом із mp4 та обкладинкою.

## Користувачка
Пише українською — відповідай українською, коротко. Відео — англійською. Часовий пояс — Тбілісі (UTC+4). Голос: ElevenLabs Charlie, налаштування з обраного зразка (stability 0.45, style 0.35, speed 1.0); після зміни налаштувань `rm -rf out/.vo-cache`, інакше лишиться старий голос; фрази з ElevenLabs довші за Piper — після `node song.js` перевір, що ключове слово не запізнюється до приземлення більше ніж на ~0.15 с. Любить пастельний стиль референсу, плашку етапів знизу, маскота.
