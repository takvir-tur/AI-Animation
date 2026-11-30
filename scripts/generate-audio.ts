import "dotenv/config";
import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, rmSync, statSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { ElevenLabsClient, type ElevenLabs } from "@elevenlabs/elevenlabs-js";

interface SceneScriptSpec {
  id: string;
  title: string;
  targetStart: number;
  targetEnd: number;
  text: string;
}

interface WordTimestamp {
  word: string;
  start: number;
  end: number;
  sceneId: string;
}

interface SceneTiming {
  id: string;
  title: string;
  start: number;
  end: number;
  duration: number;
  voiceStart: number;
  voiceEnd: number;
  text: string;
  words: WordTimestamp[];
}

interface SfxSpec {
  id: string;
  filename: string;
  prompt: string;
  durationSeconds: number;
  promptInfluence?: number;
}

const SCENES: SceneScriptSpec[] = [
  {
    id: "scene-1",
    title: "The Hook",
    targetStart: 0,
    targetEnd: 6,
    text: "If the Moon vanished right now, you wouldn't even notice for 1.3 seconds.",
  },
  {
    id: "scene-2",
    title: "Darkness & Confused Wildlife",
    targetStart: 6,
    targetEnd: 19,
    text: "Then, the night sky plunges into pitch darkness. Werewolves are officially out of a job, and nocturnal wildlife—like sea turtles and owls—lose their natural compass, throwing ecosystems into chaos.",
  },
  {
    id: "scene-3",
    title: "The Death of Tides",
    targetStart: 19,
    targetEnd: 32,
    text: "Next, say goodbye to big waves. Without the Moon’s gravity, ocean tides shrink by about two-thirds—leaving only weak tides pulled by the Sun, and disrupting coastal marine life.",
  },
  {
    id: "scene-4",
    title: "Planetary Wobble & Climate Chaos",
    targetStart: 32,
    targetEnd: 50,
    text: "Worst of all? The Moon acts as a cosmic stabilizer for Earth’s 23.5-degree tilt. Without it, our planet would wobble wildly over hundreds of thousands of years—erasing regular seasons and triggering extreme ice ages and scorching heatwaves.",
  },
  {
    id: "scene-5",
    title: "The Punchline",
    targetStart: 50,
    targetEnd: 60,
    text: "So tonight, show that giant space rock some respect. It’s literally the only thing keeping Earth from losing its balance.",
  },
];

const SFX_SPECS: SfxSpec[] = [
  {
    id: "pop",
    filename: "pop.mp3",
    prompt: "Tiny bright cartoon soap bubble pop, crisp comedic plosive",
    durationSeconds: 0.6,
    promptInfluence: 0.55,
  },
  {
    id: "crickets",
    filename: "crickets.mp3",
    prompt: "Peaceful warm summer night crickets chirping outdoors, clean subtle ambience",
    durationSeconds: 3.5,
    promptInfluence: 0.45,
  },
  {
    id: "switch-click",
    filename: "switch-click.mp3",
    prompt: "Sharp heavy mechanical light switch click snapping off into silence",
    durationSeconds: 0.6,
    promptInfluence: 0.6,
  },
  {
    id: "slide-whistle",
    filename: "slide-whistle.mp3",
    prompt: "Sad comedic downward cartoon slide whistle falling in pitch",
    durationSeconds: 1.8,
    promptInfluence: 0.6,
  },
  {
    id: "bonk",
    filename: "bonk.mp3",
    prompt: "Tiny hollow cartoon wooden bonk head bump comedic impact",
    durationSeconds: 0.7,
    promptInfluence: 0.6,
  },
  {
    id: "balloon-deflate",
    filename: "balloon-deflate.mp3",
    prompt: "Rubber balloon rapidly deflating with comedic sputtering air hiss",
    durationSeconds: 2.0,
    promptInfluence: 0.6,
  },
  {
    id: "wet-splat",
    filename: "wet-splat.mp3",
    prompt: "Cartoon wet mud splat slapstick body flop impact",
    durationSeconds: 0.9,
    promptInfluence: 0.55,
  },
  {
    id: "crab-snip",
    filename: "crab-snip.mp3",
    prompt: "Crisp sharp crab claw snip pinch sound, dry snappy click",
    durationSeconds: 0.7,
    promptInfluence: 0.6,
  },
  {
    id: "spinning-rattle",
    filename: "spinning-rattle.mp3",
    prompt: "Chaotic wooden spinning top wobbling and rattling faster out of control",
    durationSeconds: 3.5,
    promptInfluence: 0.5,
  },
  {
    id: "howling-wind",
    filename: "howling-wind.mp3",
    prompt: "Sudden freezing arctic blizzard howling wind gust burst",
    durationSeconds: 2.5,
    promptInfluence: 0.5,
  },
  {
    id: "sizzle",
    filename: "sizzle.mp3",
    prompt: "Intense rapid sizzling steam tsshh sound of ice instantly vaporizing on hot surface",
    durationSeconds: 1.2,
    promptInfluence: 0.55,
  },
  {
    id: "groovy-bass",
    filename: "groovy-bass.mp3",
    prompt: "Cool funky groovy electric bass guitar riff, upbeat retro slapstick coolness",
    durationSeconds: 4.0,
    promptInfluence: 0.55,
  },
  {
    id: "squeak",
    filename: "squeak.mp3",
    prompt: "Cute affectionate cartoon rubber toy squeak hug sound",
    durationSeconds: 0.8,
    promptInfluence: 0.6,
  },
];

function round3(n: number): number {
  return Math.round(n * 1000) / 1000;
}

function probeDuration(filePath: string): number {
  const out = execFileSync(
    "ffprobe",
    [
      "-v",
      "error",
      "-show_entries",
      "format=duration",
      "-of",
      "default=noprint_wrappers=1:nokey=1",
      filePath,
    ],
    { encoding: "utf-8" }
  ).trim();
  const parsed = Number.parseFloat(out);
  if (!Number.isFinite(parsed) || parsed <= 0) {
    throw new Error(`Invalid duration from ffprobe for ${filePath}: ${out}`);
  }
  return round3(parsed);
}

function extractWordsFromAlignment(
  alignment: ElevenLabs.CharacterAlignmentResponseModel | undefined,
  fallbackText: string,
  offsetSec: number,
  sceneId: string,
  clipDuration: number
): WordTimestamp[] {
  if (
    !alignment ||
    !alignment.characters ||
    alignment.characters.length === 0 ||
    alignment.characterStartTimesSeconds.length !== alignment.characters.length
  ) {
    const tokens = fallbackText.trim().split(/\s+/);
    const step = clipDuration / Math.max(tokens.length, 1);
    return tokens.map((word, idx) => ({
      word,
      start: round3(offsetSec + idx * step),
      end: round3(offsetSec + (idx + 1) * step),
      sceneId,
    }));
  }

  const words: WordTimestamp[] = [];
  let buf = "";
  let wordStart = -1;
  let wordEnd = -1;

  for (let i = 0; i < alignment.characters.length; i++) {
    const ch = alignment.characters[i] ?? "";
    const st = alignment.characterStartTimesSeconds[i] ?? 0;
    const en = alignment.characterEndTimesSeconds[i] ?? st;

    if (/\s/.test(ch)) {
      if (buf.length > 0) {
        words.push({
          word: buf,
          start: round3(offsetSec + wordStart),
          end: round3(offsetSec + wordEnd),
          sceneId,
        });
        buf = "";
        wordStart = -1;
        wordEnd = -1;
      }
    } else {
      if (buf.length === 0) {
        wordStart = st;
      }
      buf += ch;
      wordEnd = en;
    }
  }

  if (buf.length > 0) {
    words.push({
      word: buf,
      start: round3(offsetSec + wordStart),
      end: round3(offsetSec + wordEnd),
      sceneId,
    });
  }

  return words;
}

async function selectNarratorVoice(client: ElevenLabsClient): Promise<{ voiceId: string; name: string }> {
  const { voices } = await client.voices.getAll();
  if (!voices || voices.length === 0) {
    return { voiceId: "IKne3meq5aSn9XLyUdCD", name: "Charlie (default)" };
  }

  const preferredNames = ["charlie", "liam", "adam", "brian", "george", "chris", "will", "josh"];
  for (const preferred of preferredNames) {
    const match = voices.find((v) => v.name?.toLowerCase().includes(preferred));
    if (match) {
      return { voiceId: match.voiceId, name: match.name ?? match.voiceId };
    }
  }

  const englishVoice = voices.find(
    (v) =>
      v.labels?.language?.toLowerCase().includes("en") ||
      v.labels?.accent?.toLowerCase().includes("american") ||
      v.labels?.accent?.toLowerCase().includes("british")
  );
  const chosen = englishVoice ?? voices[0];
  return { voiceId: chosen.voiceId, name: chosen.name ?? chosen.voiceId };
}

async function streamToBuffer(stream: ReadableStream<Uint8Array>): Promise<Buffer> {
  const arrayBuf = await new Response(stream).arrayBuffer();
  return Buffer.from(arrayBuf);
}

async function main(): Promise<void> {
  if (!process.env.ELEVENLABS_API_KEY) {
    throw new Error("ELEVENLABS_API_KEY is missing in environment (.env).");
  }

  const force = process.argv.includes("--force");
  const rootDir = process.cwd();
  const publicDir = resolve(rootDir, "public");
  const sfxDir = resolve(publicDir, "sfx");
  const tmpVoDir = resolve(rootDir, ".tmp", "vo-parts");

  mkdirSync(publicDir, { recursive: true });
  mkdirSync(sfxDir, { recursive: true });
  mkdirSync(tmpVoDir, { recursive: true });

  const client = new ElevenLabsClient();
  const voice = await selectNarratorVoice(client);
  console.log(`Selected narrator voice: ${voice.name} (${voice.voiceId})`);

  // 1. Generate 5 voiceover parts with character timestamps
  interface RawVoPart {
    spec: SceneScriptSpec;
    filePath: string;
    duration: number;
    alignment?: ElevenLabs.CharacterAlignmentResponseModel;
  }

  const rawParts: RawVoPart[] = [];
  for (let i = 0; i < SCENES.length; i++) {
    const spec = SCENES[i];
    const partPath = resolve(tmpVoDir, `${spec.id}.mp3`);
    console.log(`Generating TTS for ${spec.id}...`);

    const response = await client.textToSpeech.convertWithTimestamps(voice.voiceId, {
      text: spec.text,
      modelId: "eleven_multilingual_v2",
      outputFormat: "mp3_44100_128",
      previousText: i > 0 ? SCENES[i - 1].text : undefined,
      nextText: i < SCENES.length - 1 ? SCENES[i + 1].text : undefined,
      voiceSettings: {
        stability: 0.42,
        similarityBoost: 0.8,
        style: 0.55,
        speed: 1.1,
      },
    });

    const audioBuf = Buffer.from(response.audioBase64, "base64");
    writeFileSync(partPath, audioBuf);
    const duration = probeDuration(partPath);
    console.log(`  -> ${spec.id} duration: ${duration}s`);

    rawParts.push({
      spec,
      filePath: partPath,
      duration,
      alignment: response.alignment ?? response.normalizedAlignment,
    });
  }

  // 2. Schedule non-overlapping voiceover with 0.30s leading buffer, 0.18s J-cut lead, and 0.30s scene overlap
  const LEADING_BUFFER_SEC = 0.3;
  const J_CUT_LEAD_SEC = 0.18;
  const SCENE_OVERLAP_SEC = 0.3;
  const sceneTimings: SceneTiming[] = [];
  const allWords: WordTimestamp[] = [];
  let cursor = LEADING_BUFFER_SEC;

  for (let i = 0; i < rawParts.length; i++) {
    const part = rawParts[i];
    const targetVoiceStart = round3(part.spec.targetStart + LEADING_BUFFER_SEC + 0.15);
    const voiceStart = round3(Math.max(targetVoiceStart, cursor));
    const voiceEnd = round3(voiceStart + part.duration);
    const words = extractWordsFromAlignment(
      part.alignment,
      part.spec.text,
      voiceStart,
      part.spec.id,
      part.duration
    );
    allWords.push(...words);

    sceneTimings.push({
      id: part.spec.id,
      title: part.spec.title,
      start: 0,
      end: 0,
      duration: 0,
      voiceStart,
      voiceEnd,
      text: part.spec.text,
      words,
    });

    cursor = round3(Math.max(part.spec.targetEnd + LEADING_BUFFER_SEC, voiceEnd + 0.5));
  }

  for (let i = 0; i < sceneTimings.length; i++) {
    const s = sceneTimings[i];
    const next = sceneTimings[i + 1];
    s.start = i === 0 ? 0 : round3(s.voiceStart - J_CUT_LEAD_SEC);
    s.end = next
      ? round3(next.voiceStart - J_CUT_LEAD_SEC + SCENE_OVERLAP_SEC)
      : round3(Math.max(60 + LEADING_BUFFER_SEC, s.voiceEnd + 0.6));
    s.duration = round3(s.end - s.start);
  }

  const totalDuration = round3(sceneTimings[sceneTimings.length - 1].end);

  // 3. Mix voiceover parts into a single master public/voiceover.mp3 with 30ms micro-fades
  const voiceoverOut = resolve(publicDir, "voiceover.mp3");
  const ffmpegArgs: string[] = ["-y", "-v", "error"];
  for (const part of rawParts) {
    ffmpegArgs.push("-i", part.filePath);
  }

  const filterParts: string[] = [];
  const mixInputs: string[] = [];
  for (let i = 0; i < sceneTimings.length; i++) {
    const delayMs = Math.round(sceneTimings[i].voiceStart * 1000);
    filterParts.push(
      `[${i}:a]aresample=44100,aformat=sample_fmts=fltp:channel_layouts=stereo,afade=t=in:st=0:d=0.03,afade=t=out:st=${Math.max(0, round3(rawParts[i].duration - 0.03))}:d=0.03,adelay=${delayMs}|${delayMs}[a${i}]`
    );
    mixInputs.push(`[a${i}]`);
  }
  filterParts.push(
    `${mixInputs.join("")}amix=inputs=${sceneTimings.length}:duration=longest:normalize=0,apad,atrim=0:${totalDuration},afade=t=out:st=${round3(totalDuration - 0.03)}:d=0.03[out]`
  );

  ffmpegArgs.push(
    "-filter_complex",
    filterParts.join(";"),
    "-map",
    "[out]",
    "-c:a",
    "libmp3lame",
    "-b:a",
    "192k",
    "-ar",
    "44100",
    voiceoverOut
  );

  execFileSync("ffmpeg", ffmpegArgs, { stdio: "inherit" });
  const voiceoverDuration = probeDuration(voiceoverOut);
  console.log(`Built master voiceover: public/voiceover.mp3 (${voiceoverDuration}s)`);

  // Cleanup temporary VO parts
  rmSync(tmpVoDir, { recursive: true, force: true });

  // 4. Generate all 13 SFX clips
  const sfxDurations: Record<string, number> = {};
  for (const sfx of SFX_SPECS) {
    const outPath = resolve(sfxDir, sfx.filename);
    if (!force && existsSync(outPath) && statSync(outPath).size > 512) {
      const existingDur = probeDuration(outPath);
      sfxDurations[sfx.id] = existingDur;
      console.log(`Skipping existing SFX: public/sfx/${sfx.filename} (${existingDur}s)`);
      continue;
    }

    console.log(`Generating SFX: ${sfx.filename} (${sfx.durationSeconds}s)...`);
    const stream = await client.textToSoundEffects.convert({
      text: sfx.prompt,
      durationSeconds: sfx.durationSeconds,
      promptInfluence: sfx.promptInfluence ?? 0.55,
      outputFormat: "mp3_44100_128",
    });

    const buf = await streamToBuffer(stream);
    writeFileSync(outPath, buf);
    const actualDur = probeDuration(outPath);
    sfxDurations[sfx.id] = actualDur;
    console.log(`  -> public/sfx/${sfx.filename} (${actualDur}s)`);
  }

  // 5. Write public/timestamps.json and synchronous src/components/timing-data.js
  const payload = {
    totalDuration,
    fps: 60,
    width: 1080,
    height: 1920,
    leadingBufferSec: LEADING_BUFFER_SEC,
    transitionOverlapSec: SCENE_OVERLAP_SEC,
    visualLeadSec: J_CUT_LEAD_SEC,
    voice: voice,
    voiceoverDuration,
    scenes: sceneTimings,
    words: allWords,
    sfxDurations,
  };

  const timestampsJsonPath = resolve(publicDir, "timestamps.json");
  writeFileSync(timestampsJsonPath, JSON.stringify(payload, null, 2) + "\n", "utf-8");

  const timingJsPath = resolve(rootDir, "src", "components", "timing-data.js");
  writeFileSync(
    timingJsPath,
    `// Auto-generated by scripts/generate-audio.ts — do not edit manually.\nwindow.__TIMING_DATA__ = ${JSON.stringify(payload, null, 2)};\n`,
    "utf-8"
  );

  console.log(`Wrote ${timestampsJsonPath} and ${timingJsPath}`);
}

main().catch((err) => {
  console.error("Audio generation failed:", err instanceof Error ? err.message : String(err));
  process.exit(1);
});
