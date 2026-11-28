/**
 * Typed Mascot State Store
 *
 * Coordinates Mascot, IdleDirector, CTA buttons, and Easter Eggs:
 * - Emotional/idle states: "active" | "idle" | "sleepy" | "asleep" | "wake" | "dizzy" | "greeting"
 * - Dynamic pointing: locked target position or button hover
 * - Overrides for speech bubble, waving, and easter egg hops/spins
 */

export type MascotState =
  | "active"
  | "idle"
  | "sleepy"
  | "asleep"
  | "wake"
  | "dizzy"
  | "greeting";

export interface PointingTarget {
  x: number;
  y: number;
}

type StateListener = (state: MascotState) => void;
type PointingListener = (isPointing: boolean, target?: PointingTarget) => void;
type SpeechOverrideListener = (message: string | null) => void;
type TriggerListener = () => void;

let currentState: MascotState = "active";
let isPointingActive = false;
let currentTarget: PointingTarget | undefined = undefined;
let speechOverride: string | null = null;

const stateListeners = new Set<StateListener>();
const pointingListeners = new Set<PointingListener>();
const speechListeners = new Set<SpeechOverrideListener>();
const waveListeners = new Set<TriggerListener>();
const spinListeners = new Set<TriggerListener>();

export function getMascotState(): MascotState {
  return currentState;
}

export function setMascotState(state: MascotState) {
  if (currentState === state) return;
  currentState = state;
  stateListeners.forEach((fn) => fn(state));
}

export function subscribeMascotState(listener: StateListener): () => void {
  stateListeners.add(listener);
  return () => {
    stateListeners.delete(listener);
  };
}

export function setMascotPointing(pointing: boolean, target?: PointingTarget) {
  isPointingActive = pointing;
  currentTarget = target;
  pointingListeners.forEach((fn) => fn(pointing, target));
}

export function subscribeMascotPointing(listener: PointingListener): () => void {
  pointingListeners.add(listener);
  return () => {
    pointingListeners.delete(listener);
  };
}

export function setSpeechOverride(message: string | null) {
  speechOverride = message;
  speechListeners.forEach((fn) => fn(message));
}

export function subscribeSpeechOverride(listener: SpeechOverrideListener): () => void {
  speechListeners.add(listener);
  return () => {
    speechListeners.delete(listener);
  };
}

export function triggerMascotWave() {
  waveListeners.forEach((fn) => fn());
}

export function subscribeMascotWave(listener: TriggerListener): () => void {
  waveListeners.add(listener);
  return () => {
    waveListeners.delete(listener);
  };
}

export function triggerMascotSpin() {
  spinListeners.forEach((fn) => fn());
}

export function subscribeMascotSpin(listener: TriggerListener): () => void {
  spinListeners.add(listener);
  return () => {
    spinListeners.delete(listener);
  };
}
