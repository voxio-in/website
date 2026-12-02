// Uploads one face clip or photo straight to the Voxio backend with the server SDK, skipping voxio.in
// (whose proxy refuses big bodies with 413). Same path as D:\vps\Virtual-Patient-Simulator\scripts\uploadFaces.mjs.
// Usage: node scripts/upload-face.mjs <file> [--detector s3fd|dwpose] [--box <n>] [--preview-only]
//   s3fd = wav2lip (default), dwpose = musetalk. Needs VOXIO_USER_API_KEY in .env.
import "dotenv/config";
import fs from "node:fs";
import path from "node:path";
import { Voxio } from "voxioagent/server";

const args = process.argv.slice(2);
const file = args.find((a) => !a.startsWith("--") && !/^\d+$/.test(a) && a !== "s3fd" && a !== "dwpose");
const opt = (name) => (args.includes(name) ? args[args.indexOf(name) + 1] : undefined);
const detector = opt("--detector") === "dwpose" ? "dwpose" : "s3fd";
const boxIndex = Number(opt("--box") ?? (detector === "dwpose" ? 4 : 0));
if (!file || !fs.existsSync(file)) throw new Error("Pass the clip or photo: node scripts/upload-face.mjs <file>");
if (!process.env.VOXIO_USER_API_KEY) throw new Error("VOXIO_USER_API_KEY missing in .env");

const voxio = new Voxio({ secretKey: process.env.VOXIO_USER_API_KEY, environment: process.env.VOXIO_ENVIRONMENT || "gpu", timeoutMs: 15 * 60_000 });
const bytes = new Uint8Array(fs.readFileSync(file));
const fileName = path.basename(file);
console.log(`${fileName}: ${(bytes.length / 2 ** 20).toFixed(1)} MB, detector ${detector}, box ${boxIndex}`);

const prev = await voxio.faces.preview(bytes, { fileName, detector });
const out = file.replace(/\.[^.]+$/, "") + ".preview.png";
fs.writeFileSync(out, Buffer.from(await prev.image.arrayBuffer()));
console.log(`preview: ${prev.count} face(s), saved ${out}`);
if (prev.count < 1) process.exit(1);
if (args.includes("--preview-only")) process.exit(0);

const up = await voxio.faces.upload(bytes, { fileName, detector, boxIndex });
console.log(`uploaded: ${up.uuid} (${up.frames} frames, ${up.detector})`);
