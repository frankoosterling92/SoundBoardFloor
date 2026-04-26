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

// Voice IDs van ElevenLabs — DEFAULT voices die elk gratis account heeft.
// (Library voices vereisen een betaald plan om via de API te gebruiken.)
// Andere defaults bekijken: https://elevenlabs.io/app/voice-lab
const VOICES = {
    gruff_male:     'pqHfZKP75CvOlQylNhV4', // "Bill" — older, deep, gravelly
    deep_narrator:  'nPczCjzI2devNBz1zQrb', // "Brian" — deep American narrator
    energetic_male: 'TX3LPaxmHKxFdv7VOQHJ', // "Liam" — warm, energetic young male
    cheerful_fem:   'FGY2WhTYpPnrIDTdsKH5', // "Laura" — bright, cheerful
    soft_male:      'JBFqnCBsd6RMkjVDRZzb', // "George" — warm, soft-spoken British male
    young_fem:      'XrExE9yKIg1WjnnlVkGX', // "Matilda" — young, upbeat female
    young_male:     'bIHbv24MWmeRgasZH58o', // "Will" — conversational young male
};

// Een clip kan 1+ segmenten hebben. Bij meerdere segmenten worden de mp3-buffers
// achter elkaar geplakt (werkt prima voor ElevenLabs mpeg-output).
const CLIPS = [
    {
        file: 'manschot.mp3',
        segments: [{
            text: 'Vandaag niet, Manschot.',
            voice: VOICES.gruff_male,
            // Zeurderig — lagere stability + meer style voor karakter, geen ellipses (soepel)
            settings: { stability: 0.40, similarity_boost: 0.75, style: 0.55, use_speaker_boost: true },
        }],
    },
    {
        file: 'ome-hugo.mp3',
        segments: [{
            text: 'Ome Hugo.',
            voice: VOICES.deep_narrator,
            // Forceer Nederlands met turbo_v2_5 — multilingual_v2 detecteert auto en
            // geeft Engelse uitspraak van de "G". Turbo accepteert language_code.
            model: 'eleven_turbo_v2_5',
            languageCode: 'nl',
            settings: { stability: 0.55, similarity_boost: 0.75, style: 0.20, use_speaker_boost: true },
        }],
    },
    {
        file: 'dance-battle.mp3',
        segments: [{
            text: 'Tijd voor een dance battle!',
            voice: VOICES.energetic_male,
            settings: { stability: 0.30, similarity_boost: 0.80, style: 0.70, use_speaker_boost: true },
        }],
    },
    {
        file: 'beste-wensen.mp3',
        segments: [
            {
                // Stem 1 — vrolijk, blij (jonge man Liam)
                text: 'De beste wensen!',
                voice: VOICES.energetic_male,
                settings: { stability: 0.35, similarity_boost: 0.75, style: 0.70, use_speaker_boost: true },
            },
            {
                // Stem 2 — boos (oudere zware stem Bill, duidelijk contrast met stem 1)
                text: 'Dat bepaal ik zelf wel!',
                voice: VOICES.gruff_male,
                settings: { stability: 0.25, similarity_boost: 0.75, style: 0.80, use_speaker_boost: true },
            },
        ],
    },
    {
        file: 'you-like-digs.mp3',
        segments: [{
            text: 'You like digs?',
            voice: VOICES.soft_male,
            // Wat speels/zachte delivery — losse stability, beetje style
            settings: { stability: 0.40, similarity_boost: 0.75, style: 0.50, use_speaker_boost: true },
        }],
    },
    {
        file: 'pussys.mp3',
        segments: [{
            text: "Pussy's!",
            voice: VOICES.young_male,
            // Zeurderig: lage stability + flink style voor klagerige expressie
            settings: { stability: 0.30, similarity_boost: 0.75, style: 0.65, use_speaker_boost: true },
        }],
    },
];

const DEFAULT_MODEL = 'eleven_multilingual_v2'; // Auto-detect, ondersteunt Nederlands

const audioDir = 'audio';
if (!existsSync(audioDir)) mkdirSync(audioDir, { recursive: true });

async function ttsSegment(segment) {
    const url = `https://api.elevenlabs.io/v1/text-to-speech/${segment.voice}`;
    const body = {
        text: segment.text,
        model_id: segment.model ?? DEFAULT_MODEL,
        voice_settings: segment.settings,
    };
    if (segment.languageCode) body.language_code = segment.languageCode;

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
        throw new Error(`ElevenLabs API ${response.status}: ${await response.text()}`);
    }
    return Buffer.from(await response.arrayBuffer());
}

async function generate(clip) {
    const summary = clip.segments.map(s => `"${s.text}"`).join(' + ');
    process.stdout.write(`→ ${clip.file} (${summary})... `);

    const buffers = [];
    for (const segment of clip.segments) {
        buffers.push(await ttsSegment(segment));
    }
    const combined = Buffer.concat(buffers);
    writeFileSync(join(audioDir, clip.file), combined);
    console.log(`✓ (${(combined.length / 1024).toFixed(1)} kB)`);
}

// Optionele CLI filter: `npm run generate -- pussys hugo` regenereert alleen
// matchende clips (op basis van substring in de bestandsnaam).
const filters = process.argv.slice(2).map(a => a.toLowerCase());
const clipsToRun = filters.length
    ? CLIPS.filter(c => filters.some(f => c.file.toLowerCase().includes(f)))
    : CLIPS;

if (filters.length && clipsToRun.length === 0) {
    console.error(`Geen clips gevonden voor filter(s): ${filters.join(', ')}`);
    process.exit(1);
}

console.log(`Genereer ${clipsToRun.length} audiobestand(en) via ElevenLabs...\n`);

for (const clip of clipsToRun) {
    try {
        await generate(clip);
    } catch (err) {
        console.error(`   ${err.message}`);
        process.exit(1);
    }
}

console.log('\n✅ Klaar! Open index.html in je browser.');
