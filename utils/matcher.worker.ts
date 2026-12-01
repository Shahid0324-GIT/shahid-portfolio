// Runs in a background thread. It downloads a small sentence model once, then finds the
// prepared question closest in meaning to what the visitor typed. Nothing leaves the device.
import * as ort from "onnxruntime-web/wasm";
import { Tokenizer } from "@huggingface/tokenizers";

// all-MiniLM-L6-v2 (Apache 2.0), pinned to one revision.
const MODEL = "https://huggingface.co/Xenova/all-MiniLM-L6-v2/resolve/751bff37182d3f1213fa05d7196b954e230abad9/";
const MODEL_FILE = "onnx/model_quantized.onnx";
const CACHE = "byte-matcher-v1";
// Only used for the progress bar.
const EXPECTED_BYTES = 23_800_000;

export type ToWorker = { type: "load"; origin: string; examples: string[] } | { type: "match"; id: number; text: string };
export type FromWorker =
  | { type: "progress"; share: number }
  | { type: "ready" }
  | { type: "failed"; reason: string }
  | { type: "match"; id: number; index: number; score: number };

const send = (message: FromWorker) => self.postMessage(message);

let received = 0;
/** A file from the browser's cache, or downloaded and kept there for next time. */
async function file(path: string) {
  const url = MODEL + path;
  const cache = await caches.open(CACHE).catch(() => null);
  const saved = await cache?.match(url);
  if (saved) return saved.arrayBuffer();
  const response = await fetch(url);
  if (!response.ok || !response.body) throw new Error(`${path}: ${response.status}`);
  const reader = response.body.getReader();
  const parts: Uint8Array<ArrayBuffer>[] = [];
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    parts.push(new Uint8Array(value));
    received += value.length;
    send({ type: "progress", share: Math.min(.99, received / EXPECTED_BYTES) });
  }
  const whole = new Blob(parts);
  // A full or private browser may refuse to store it; the download still works.
  await cache?.put(url, new Response(whole)).catch(() => {});
  return whole.arrayBuffer();
}

let session: ort.InferenceSession;
let tokenizer: Tokenizer;
let vectors: Float32Array[] = [];

/** The meaning of a sentence as a unit-length list of numbers. */
async function embed(text: string) {
  const { ids } = tokenizer.encode(text.toLowerCase());
  const shape = [1, ids.length];
  const tensor = (values: number[]) => new ort.Tensor("int64", BigInt64Array.from(values, BigInt), shape);
  const input: Record<string, ort.Tensor> = { input_ids: tensor(ids), attention_mask: tensor(ids.map(() => 1)) };
  if (session.inputNames.includes("token_type_ids")) input.token_type_ids = tensor(ids.map(() => 0));
  const output = (await session.run(input))[session.outputNames[0]];
  const data = output.data as Float32Array;
  const width = output.dims[2];
  const mean = new Float32Array(width);
  for (let token = 0; token < ids.length; token++) for (let i = 0; i < width; i++) mean[i] += data[token * width + i];
  const length = Math.hypot(...mean) || 1;
  return mean.map(value => value / length);
}

async function load(origin: string, examples: string[]) {
  // The bundler gives the runtime's file as a path from the site root, which a
  // background thread cannot resolve by itself.
  const runtime = new URL("../node_modules/onnxruntime-web/dist/ort-wasm-simd-threaded.wasm", import.meta.url);
  ort.env.wasm.wasmPaths = { wasm: new URL(String(runtime), origin).href };
  const text = async (path: string) => JSON.parse(new TextDecoder().decode(await file(path)));
  const [model, config, settings] = await Promise.all([file(MODEL_FILE), text("tokenizer.json"), text("tokenizer_config.json")]);
  // Several threads would need special page headers, and one is quick enough here.
  ort.env.wasm.numThreads = 1;
  ort.env.logLevel = "error";
  session = await ort.InferenceSession.create(new Uint8Array(model), { executionProviders: ["wasm"] });
  tokenizer = new Tokenizer(config, settings);
  for (const example of examples) vectors.push(await embed(example));
  send({ type: "ready" });
}

// Questions are handled one at a time, in order.
let queue = Promise.resolve();
self.onmessage = ({ data }: MessageEvent<ToWorker>) => {
  queue = queue.then(async () => {
    if (data.type === "load") {
      vectors = [];
      await load(data.origin, data.examples);
      return;
    }
    const asked = await embed(data.text);
    let index = -1, score = -1;
    vectors.forEach((vector, i) => {
      let dot = 0;
      for (let j = 0; j < vector.length; j++) dot += vector[j] * asked[j];
      if (dot > score) { score = dot; index = i; }
    });
    send({ type: "match", id: data.id, index, score });
  }).catch((error: unknown) => {
    if (data.type === "load") send({ type: "failed", reason: String(error) });
    else send({ type: "match", id: data.id, index: -1, score: 0 });
  });
};
