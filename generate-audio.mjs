// Genereert de mp3-bestanden voor de soundboard via ElevenLabs.
// Run met: npm run generate
//
// Vereist een .env bestand met ELEVENLABS_API_KEY=...
// Pak een key via https://elevenlabs.io/app/settings/api-keys

import { readFileSync, writeFileSync, existsSync, mkdirSync } from 'node:fs';
import { join } from 'node:path';

function loadEnv() {
    if (!existsSync('.env')) return;
    const lines = readFileSync('.env', 'utf8').split('\n');
    for (const line of lines) {
        const trimmed = line.trim();
        if (!trimmed || trimmed.startsWith('#')) continue;
        const eq = trimmed.indexOf('=');
        if (eq === -1) continue;
        const key = trimmed.slice(0, eq).trim();
        const value = trimmed.slice(eq + 1).trim().replace(/^["']|["']$/g, '');
        if (!process.env[key]) process.env[key] = value;
    }
}

loadEnv();

const API_KEY = process.env.ELEVENLABS_API_KEY;
if (!API_KEY || API_KEY === 'your_api_key_here') {
    console.error('❌ ELEVENLABS_API_KEY ontbreekt. Maak een .env bestand op basis van .env.example.');
    process.exit(1);
}

// Voice IDs van ElevenLabs (publieke library voices).
// Wil je een andere stem? Open https://elevenlabs.io/app/voice-library
// kies een stem, klik "Add to my voices" en kopieer het Voice ID.
const VOICES = {
    gruff_male:    '2EiwWnXFnvU5JabPnv8n', // "Clyde" — war veteran, gruff/deep
    calm_male:     'pNInz6obpgDQGBftFcfV', // "Adam" — deep, calm narrator
    energetic_fem: 'XB0fDUnXU5powFXDhCwa', // "Charlotte" — warm, expressive
};

const CLIPS = [
    {
        file: 'manschot.mp3',
        text: 'Vandaag niet, Manschot.',
        voice: VOICES.gruff_male,
        // Snauwende, lage beveiligerstem, rustig tempo
        settings: { stability: 0.65, similarity_boost: 0.75, style: 0.35, use_speaker_boost: true },
    },
    {
        file: 'ome-hugo.mp3',
        text: 'Ome... Hugo.',
        voice: VOICES.calm_male,
        // Langzaam, verveeld — lagere stability geeft meer expressie
        settings: { stability: 0.40, similarity_boost: 0.75, style: 0.25, use_speaker_boost: true },
    },
    {
        file: 'dance-battle.mp3',
        text: 'Tijd voor een dance battle!',
        voice: VOICES.energetic_fem,
        // Enthousiast — losse stability + hoge style
        settings: { stability: 0.30, similarity_boost: 0.80, style: 0.70, use_speaker_boost: true },
    },
];

const MODEL = 'eleven_multilingual_v2'; // Ondersteunt Nederlands

const audioDir = 'audio';
if (!existsSync(audioDir)) mkdirSync(audioDir, { recursive: true });

async function generate(clip) {
    const url = `https://api.elevenlabs.io/v1/text-to-speech/${clip.voice}`;
    const body = {
        text: clip.text,
        model_id: MODEL,
        voice_settings: clip.settings,
    };

    process.stdout.write(`→ ${clip.file} ("${clip.text}")... `);

    const response = await fetch(url, {
        method: 'POST',
        headers: {
            'xi-api-key': API_KEY,
            'Content-Type': 'application/json',
            'Accept': 'audio/mpeg',
        },
        body: JSON.stringify(body),
    });

    if (!response.ok) {
        const errText = await response.text();
        console.log('❌');
        throw new Error(`ElevenLabs API ${response.status}: ${errText}`);
    }

    const buffer = Buffer.from(await response.arrayBuffer());
    writeFileSync(join(audioDir, clip.file), buffer);
    console.log(`✓ (${(buffer.length / 1024).toFixed(1)} kB)`);
}

console.log(`Genereer ${CLIPS.length} audiobestanden via ElevenLabs (${MODEL})...\n`);

for (const clip of CLIPS) {
    try {
        await generate(clip);
    } catch (err) {
        console.error(`   ${err.message}`);
        process.exit(1);
    }
}

console.log('\n✅ Klaar! Open index.html in je browser.');
