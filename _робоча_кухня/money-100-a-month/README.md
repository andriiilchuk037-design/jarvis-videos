# money-100-a-month — «$100 a Month» (Money, Simply · Short 9:16 · 43 с)

Зроблено скілом **lemo-opuscar** (бібліотека стилів github.com/lemomo-ai/lemo-opuscar), стиль **Data Physicalization**: справжні 3D-монети (three.js), мідь = вкладене, золото = зароблене, 1 монета = $1 000, кожна 10-та — з темним ребром.
Це НЕ рушій animation-studio: проєкт бере інструменти з бібліотеки lemo-opuscar (`$LIB/core/...`), а не з `../bin`.

- `timeline.js` — усі таймінги, цифри, написи (єдине джерело)
- `set.js` — сцена: горіхова дошка, монети, латунна шайба; `film.js` — камера, підписи, субтитри, фінальна картка
- `mix.py` — музика (семпли VSCO2/VCSL, CC0) + звуки монет + голос → `out/mix.wav`
- `voice/` — озвучка ElevenLabs «Chris» (вже згенерована, повторно кредити не витрачає), `tools/tts_eleven.py` — генератор
- `FACTS.md` — звідки кожна цифра; `TREATMENT.md` — план ролика; `CREDITS` — ліцензії

## Збірка
1. Бібліотека: `git clone https://github.com/lemomo-ai/lemo-opuscar ~/lemo-opuscar && sh ~/lemo-opuscar/plugin/skills/lemo-opuscar/scripts/setup.sh deps`
2. Потрібен **ffmpeg 7+** у PATH (в Ubuntu 24.04 стоїть 6.1 — mux.sh його відхиляє; можна покласти ffmpeg 7+ у `bin/` цієї папки).
3. `sh build.sh` (без GPU рендер ~22 хв на 4 ядрах; `SS=2` — якісніше, але вчетверо довше).
