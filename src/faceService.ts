import * as faceapi from '@vladmandic/face-api';

const MODEL_URL = 'https://justadudewhohacks.github.io/face-api.js/models';
const STORAGE_KEY = 'reconhecimento_facial_cadastros_v1';

export interface PessoaCadastrada {
  id: string;
  nome: string;
  descriptor: number[];
}

export interface AnaliseRosto {
  detectado: boolean;
  reconhecido: boolean;
  nome: string | null;
  similaridade: number; // 0 a 100
  distancia: number | null;
  descriptor: Float32Array | null;
  box: { x: number; y: number; width: number; height: number } | null;
}

const detectorOptions = new faceapi.TinyFaceDetectorOptions({
  inputSize: 416,
  scoreThreshold: 0.2,
});

export async function carregarModelos(): Promise<void> {
  await Promise.all([
    faceapi.nets.tinyFaceDetector.loadFromUri(MODEL_URL),
    faceapi.nets.faceLandmark68Net.loadFromUri(MODEL_URL),
    faceapi.nets.faceRecognitionNet.loadFromUri(MODEL_URL),
  ]);
}

export function listarPessoas(): PessoaCadastrada[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function salvarPessoa(nome: string, descriptor: Float32Array | number[]): PessoaCadastrada {
  const atuais = listarPessoas();
  const nova: PessoaCadastrada = {
    id: typeof crypto !== 'undefined' && crypto.randomUUID ? crypto.randomUUID() : String(Date.now()),
    nome: nome.trim(),
    descriptor: Array.isArray(descriptor) ? descriptor : Array.from(descriptor),
  };
  localStorage.setItem(STORAGE_KEY, JSON.stringify([...atuais, nova]));
  return nova;
}

export function limparPessoas(): void {
  localStorage.removeItem(STORAGE_KEY);
}

export async function analisarRosto(
  input: HTMLImageElement | HTMLVideoElement | HTMLCanvasElement,
  threshold = 0.62
): Promise<AnaliseRosto> {
  if (input instanceof HTMLVideoElement) {
    if (input.readyState < 2 || input.videoWidth === 0 || input.videoHeight === 0) {
      return {
        detectado: false,
        reconhecido: false,
        nome: null,
        similaridade: 0,
        distancia: null,
        descriptor: null,
        box: null,
      };
    }
  }

  if (input instanceof HTMLImageElement) {
    if (!input.complete || input.naturalWidth === 0 || input.naturalHeight === 0) {
      await new Promise<void>((resolve) => {
        input.onload = () => resolve();
        input.onerror = () => resolve();
      });
    }
  }

  const deteccao = await faceapi
    .detectSingleFace(input, detectorOptions)
    .withFaceLandmarks()
    .withFaceDescriptor();

  if (!deteccao) {
    return {
      detectado: false,
      reconhecido: false,
      nome: null,
      similaridade: 0,
      distancia: null,
      descriptor: null,
      box: null,
    };
  }

  const box = {
    x: deteccao.detection.box.x,
    y: deteccao.detection.box.y,
    width: deteccao.detection.box.width,
    height: deteccao.detection.box.height,
  };

  const cadastros = listarPessoas();
  if (cadastros.length === 0) {
    return {
      detectado: true,
      reconhecido: false,
      nome: null,
      similaridade: 0,
      distancia: null,
      descriptor: deteccao.descriptor,
      box,
    };
  }

  const labeled = cadastros.map(
    (pessoa) =>
      new faceapi.LabeledFaceDescriptors(pessoa.nome, [
        new Float32Array(pessoa.descriptor),
      ])
  );

  const matcher = new faceapi.FaceMatcher(labeled, threshold);
  const match = matcher.findBestMatch(deteccao.descriptor);

  const percentual = Math.max(0, Math.min(100, Math.round((1 - match.distance) * 100)));

  if (!match || match.label === 'unknown') {
    return {
      detectado: true,
      reconhecido: false,
      nome: null,
      similaridade: percentual,
      distancia: match ? match.distance : null,
      descriptor: deteccao.descriptor,
      box,
    };
  }

  return {
    detectado: true,
    reconhecido: true,
    nome: match.label,
    similaridade: percentual,
    distancia: match.distance,
    descriptor: deteccao.descriptor,
    box,
  };
}

export async function extrairDescritor(
  input: HTMLImageElement | HTMLVideoElement | HTMLCanvasElement
): Promise<Float32Array | null> {
  const res = await analisarRosto(input);
  return res.descriptor;
}

export function reconhecerDescritor(
  descriptor: Float32Array | number[] | null | undefined,
  threshold = 0.62
): { reconhecido: boolean; nome: string | null; distancia: number | null; similaridade: number } {
  const cadastros = listarPessoas();
  if (!descriptor || cadastros.length === 0) {
    return { reconhecido: false, nome: null, distancia: null, similaridade: 0 };
  }

  const descArray = descriptor instanceof Float32Array ? descriptor : new Float32Array(descriptor);
  const labeled = cadastros.map(
    (pessoa) =>
      new faceapi.LabeledFaceDescriptors(pessoa.nome, [
        new Float32Array(pessoa.descriptor),
      ])
  );

  const matcher = new faceapi.FaceMatcher(labeled, threshold);
  const match = matcher.findBestMatch(descArray);
  const similaridade = Math.max(0, Math.min(100, Math.round((1 - match.distance) * 100)));

  if (!match || match.label === 'unknown') {
    return { reconhecido: false, nome: null, distancia: match?.distance ?? null, similaridade };
  }

  return { reconhecido: true, nome: match.label, distancia: match.distance, similaridade };
}
