---
name: new-why-video
description: Зробити наступне відео для каналу «Why It Works» (анімоване пояснення «як це працює», 9:16, ~62 с, креслярський стиль, голос Matilda) — з КАНАЛ_2_WHY_IT_WORKS/ПЛАН_ВІДЕО.md, з обкладинкою, текстами і srt.
---
# Нове відео «Why It Works»

Канал №2. **Не змішувати з «Dad Can Do It!»** — усе готове кладеться лише в `КАНАЛ_2_WHY_IT_WORKS/`.
Стратегія і правила хуків: `КАНАЛ_2_WHY_IT_WORKS/СТРАТЕГІЯ.md`. Мова — англійська.

## 0. Тема і папка
- `КАНАЛ_2_WHY_IT_WORKS/ПЛАН_ВІДЕО.md`: перший ⬜ → 🔧. NN = номер рядка двома цифрами.
- slug — англійський, коротко: `why-we-need-sleep`, `how-gps-works`.
```bash
cd _робоча_кухня
mkdir <slug> && (cd why-planes-stay-in-the-air && tar cf - --exclude=out .) | (cd <slug> && tar xf -)
```
Основа — пілот `why-planes-stay-in-the-air` (рушій, таймінг, хук, плашка етапів, фінал уже налаштовані).

## 1. Факти (обов'язково, до сценарію)
Правило YouTube 2026 проти шаблонних відео → кожне відео — окреме дослідження. Перевір 2–3 джерела (WebSearch: NASA, NIH, Britannica, університети, центробанки…).
Жодних поширених міфів як правди (міф можна **розвінчати** — це сильний момент). Числа — округлені й правдиві. Здоров'я/гроші — без порад «робіть так», лише пояснення.
Коротко запиши джерела в `3_ТЕКСТИ_ДЛЯ_ПУБЛІКАЦІЇ/NN_<slug>.md` (розділ Sources, для нас; в опис YouTube не обов'язково).

## 2. Сценарій → `score.js`
Таймінг як у пілоті (не міняти): 120 BPM, вступ 2 такти, **6 частин × 4 такти (8 с)**, фінал 4 такти, DURATION ≈ 62 с.
- `STAGES` (5 пунктів) і `steps` (n, title 1–3 слова, stage, accent з палітри TEAL #5EE6D0 / YEL #FFD24A / SKY #7FB8FF / LILAC #C9A6FF / CORAL #FF7A59, cap — підпис з кольоровими плашками).
- **Хук (0–2 с):** парадокс або вражаюче число великими літерами + картинка + пілюля «How?» (`scenePreview`), далі `sceneHook`: «WHY IT WORKS · #NN», питання, пілюля «in 60 seconds».
- **Перша фраза VO** = те саме питання/число (≤ 3.5 с). Ніяких «Hi guys».
- На кожну частину 3 фрази: A (до m1), B (до m2), C (коротка «вау»-деталь). Кожні ~20 с — «відкритий цикл» («But here's the weird part…»). Одна частина бажано — розвінчання міфу.
- Фінал: підсумок одним реченням + «What should I explain next? Tell me in the comments!».
- Озвучка: ≤ ~750 символів на відео (ліміт ElevenLabs!). Розмовна мова, 2-га особа.
- Після першого `node song.js` подивись реальні довжини в `out/voice.json` і переставити фрази: A на `m1 - (dur + 0.05)`, B на `m2 - (dur + 0.05)`, C на `m2 + 0.35`. Жодних накладань (end < t наступної), остання фраза закінчується до DURATION − 1.5.
- Маркери verify: forces/wing/… → назви під свою тему; title `sync: 'v'` як у пілоті.

## 3. Картинка → `film.js`
Креслярський стиль: темно-синій фон NAVY #13233F з сіткою, панель `P` з підписом «FIG. n — …» і кутиками, тонкі світлі лінії, акценти палітри. Хелпери вже є: `panel`, `caption`, `header` («PART n / 6»), `label`, `popLabel`, `sparkle`, `dotted`, `arrow`, `gauge`, `streamline`.
- Перемалюй `scenePreview`, `sceneHook`, `scene1..6`, `sceneOutro` під тему — **свої ілюстрації** (не перефарбований літак). Рух у кожному кадрі, пауз > 1.5 с без руху немає.
- Кадр 0.03 с має вже показувати хук-текст (stampK з від'ємним зсувом).
- Нічого не накладається, текст у межах панелі й екрана (праві 140 px — інтерфейс TikTok).
- `song.js`: голос Matilda вже за замовчуванням; fx (pop/thud) прив'яжи до своїх `moves`/`ev`.

## 4. Перевірка і рендер
```bash
node song.js
node engine/render.js sheet 0 62 25 5          # огляд — ДИВИСЬ картинку
node engine/render.js stills 0.03 ...          # крупно хук і складні моменти
node engine/render.js video && node engine/render.js mux && node engine/render.js verify   # у фоні, має бути ✓ in sync
```

## 5. Готові файли (тільки в КАНАЛ_2_WHY_IT_WORKS/)
- `1_ГОТОВІ_ВІДЕО/NN_<slug>.mp4` ← `out/<slug>.mp4`
- `2_ОБКЛАДИНКИ/NN_<slug>.png` ← кадр хука: `node engine/render.js stills 1.2` → `out/stills/t_001.20.png`
- `3_ТЕКСТИ_ДЛЯ_ПУБЛІКАЦІЇ/NN_<slug>.md` (зразок `01_why-planes-stay-in-the-air.md`: Title ≤ 100 з `#shorts`, Description з 6 пунктами, хештеги, Tags, Subtitles, Audience, TikTok caption, Sources)
- `3_ТЕКСТИ_ДЛЯ_ПУБЛІКАЦІЇ/NN_<slug>.srt`: `python3 _робоча_кухня/scripts/make-srt.py _робоча_кухня/<slug> КАНАЛ_2_WHY_IT_WORKS/3_ТЕКСТИ_ДЛЯ_ПУБЛІКАЦІЇ/NN_<slug>.srt`
- ПЛАН_ВІДЕО.md: ✅ + шлях; рядок у таблицю «Готові відео» в `КАНАЛ_2_WHY_IT_WORKS/README.md`.
- Коміт (з атрибуцією сесії) і `git -c push.negotiate=true push -q origin main`.

## Озвучка — автоматична підгонка
`node song.js && python3 ../scripts/vo-retime.py . && node song.js && python3 ../scripts/vo-retime.py . --check` → «✓ озвучка чиста» (кінець фраз A/B на приземленні руху, без накладань і без фраз поверх штампу кроку). Фраза C ≤ 1.5 с.
