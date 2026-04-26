# Soundboard Floor's Bruiloft

Een simpele webpagina met geluidsknoppen voor de bruiloft van Floor.

## Knoppen

| Knop | Tekst | Stem |
|------|-------|------|
| 🚫 | "Vandaag niet, Manschot." | Zware beveiliger, snauwend, rustig tempo |
| 😴 | "Ome Hugo" | Langzaam, tikkeltje verveeld |
| 💃 | "Tijd voor een dance battle!" | Enthousiast |

## Audio genereren (ElevenLabs)

1. Maak een `.env` aan op basis van `.env.example` en vul je ElevenLabs API key in:
   ```
   ELEVENLABS_API_KEY=sk_...
   ```
   (Pak je key via https://elevenlabs.io/app/settings/api-keys)

2. Genereer de audiobestanden:
   ```bash
   npm run generate
   ```
   De mp3's komen in de `audio/` map.

3. Niet tevreden met een stem? Pas `VOICES` aan in [generate-audio.mjs](generate-audio.mjs).
   Andere stemmen vind je in de [ElevenLabs Voice Library](https://elevenlabs.io/app/voice-library).

## Lokaal openen

Dubbelklik `index.html` — dat is alles.

## Online zetten (GitHub Pages)

Na pushen naar GitHub: `Settings → Pages → Source: main / root`. De soundboard staat dan op
`https://<username>.github.io/SoundBoardFloor/`.

## Bestanden

- `index.html` — de knoppen
- `styles.css` — opmaak
- `app.js` — afspeellogica
- `generate-audio.mjs` — ElevenLabs script
- `audio/` — gegenereerde mp3's
