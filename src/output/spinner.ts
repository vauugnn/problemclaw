import ora, { type Ora } from "ora";

let spinnerInstance: Ora | null = null;
let jsonMode = false;

export function setJsonMode(enabled: boolean): void {
  jsonMode = enabled;
}

export function startSpinner(text: string): Ora | null {
  if (jsonMode) return null;
  spinnerInstance = ora(text).start();
  return spinnerInstance;
}

export function updateSpinner(text: string): void {
  if (spinnerInstance) {
    spinnerInstance.text = text;
  }
}

export function succeedSpinner(text: string): void {
  if (spinnerInstance) {
    spinnerInstance.succeed(text);
    spinnerInstance = null;
  }
}

export function failSpinner(text: string): void {
  if (spinnerInstance) {
    spinnerInstance.fail(text);
    spinnerInstance = null;
  }
}

export function stopSpinner(): void {
  if (spinnerInstance) {
    spinnerInstance.stop();
    spinnerInstance = null;
  }
}
