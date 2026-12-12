
export function assertObj(v: unknown): asserts v is Record<string, unknown> {
  if (typeof v !== "object" || v === null || Array.isArray(v)) {
    throw new TypeError(`input is not an object`);
  }
}

export function line(): void{
  console.log("==============================================================")
}