export const STORAGE_KEY = "bitacora-todo-state-v1";
export const LIMIT_PRESETS = [10, 20, 30] as const;
export const MAX_LIMIT = 9999;

export type Status = "lista" | "visitada" | "lista_espera";

export interface Pet {
  id: string;
  name: string;
  number?: number;
  status: Status;
  checked?: boolean;
}

export interface AppState {
  items: Pet[];
  limit: number;
}

export interface StoredTodo {
  state: AppState;
  tab: Status;
}

export type Ok<T> = { ok: true; value: T };
export type Err = { ok: false; error: string };
export type Result<T> = Ok<T> | Err;
export type StateResult = { ok: true; state: AppState } | Err;

export function emptyState(): AppState {
  return { items: [], limit: 10 };
}

export function countStatus(items: Pet[], status: Status): number {
  return items.filter((item) => item.status === status).length;
}

export function hasRoom(items: Pet[], limit: number): boolean {
  return countStatus(items, "lista") < limit;
}

export function parseName(raw: string): Result<string> {
  const value = raw.trim();
  if (!value) return { ok: false, error: "Escribe un nombre antes de agregar." };
  return { ok: true, value };
}

export function parseLevel(raw: string): Result<number | undefined> {
  const value = raw.trim();
  if (!value) return { ok: true, value: undefined };
  if (!/^\d+$/.test(value)) {
    return { ok: false, error: "Ingresa solo números enteros entre 1 y 999." };
  }
  const number = Number.parseInt(value, 10);
  if (number < 1 || number > 999) {
    return { ok: false, error: "El número debe estar entre 1 y 999." };
  }
  return { ok: true, value: number };
}

export function parseLimit(raw: string): Result<number> {
  const value = raw.trim();
  if (!value || !/^\d+$/.test(value)) {
    return { ok: false, error: "Ingresa un límite válido mayor a 0." };
  }
  const limit = Number.parseInt(value, 10);
  if (limit < 1 || limit > MAX_LIMIT) {
    return { ok: false, error: `El límite debe estar entre 1 y ${MAX_LIMIT}.` };
  }
  return { ok: true, value: limit };
}

export function addPet(
  state: AppState,
  nameRaw: string,
  levelRaw: string,
  createId: () => string = () => crypto.randomUUID(),
): StateResult {
  const name = parseName(nameRaw);
  if (!name.ok) return name;
  const level = parseLevel(levelRaw);
  if (!level.ok) return level;
  if (!hasRoom(state.items, state.limit)) {
    return {
      ok: false,
      error: `Límite de ${state.limit} registros alcanzado. Modifica el límite para agregar más.`,
    };
  }
  const pet: Pet =
    level.value === undefined
      ? { id: createId(), name: name.value, status: "lista" }
      : { id: createId(), name: name.value, number: level.value, status: "lista" };
  return { ok: true, state: { ...state, items: [...state.items, pet] } };
}

export function sanitizeLevelInput(raw: string): string {
  const digits = raw.replace(/\D/g, "").slice(0, 3);
  if (digits === "") return "";
  return String(Math.min(999, Math.max(1, Number(digits))));
}

export function movePet(state: AppState, id: string, status: Status): StateResult {
  const current = state.items.find((item) => item.id === id);
  if (!current || current.status === status) return { ok: true, state };
  if (status === "lista" && !hasRoom(state.items, state.limit)) {
    return {
      ok: false,
      error: `La lista está llena (${state.limit} registros). Amplía el límite para restaurarlo.`,
    };
  }
  if (status === "lista" && current.status === "lista_espera") {
    const restored: Pet = { id: current.id, name: current.name, status: "lista" };
    if (current.number !== undefined) restored.number = current.number;
    return {
      ok: true,
      state: {
        ...state,
        items: [...state.items.filter((item) => item.id !== id), restored],
      },
    };
  }
  return {
    ok: true,
    state: {
      ...state,
      items: state.items.map((item) => {
        if (item.id !== id) return item;
        const next: Pet = { id: item.id, name: item.name, status };
        if (item.number !== undefined) next.number = item.number;
        return next;
      }),
    },
  };
}

export function toggleChecked(state: AppState, id: string): AppState {
  return {
    ...state,
    items: state.items.map((item) => {
      if (item.id !== id || item.status !== "lista") return item;
      if (item.checked) {
        const next: Pet = { id: item.id, name: item.name, status: item.status };
        if (item.number !== undefined) next.number = item.number;
        return next;
      }
      return { ...item, checked: true };
    }),
  };
}

export function moveMarkedToVisited(state: AppState): AppState {
  return {
    ...state,
    items: state.items.map((item) => {
      if (item.status !== "lista" || !item.checked) return item;
      const next: Pet = { id: item.id, name: item.name, status: "visitada" };
      if (item.number !== undefined) next.number = item.number;
      return next;
    }),
  };
}

export function updatePet(state: AppState, id: string, nameRaw: string, levelRaw: string): StateResult {
  const current = state.items.find((item) => item.id === id);
  if (!current) return { ok: false, error: "No se encontró el registro que intentas editar." };
  const name = nameRaw.trim();
  if (!name) return { ok: false, error: "Escribe un nombre para guardar los cambios." };
  const level = parseLevel(levelRaw);
  if (!level.ok) return level;
  const next: Pet = { id: current.id, name, status: current.status };
  if (level.value !== undefined) next.number = level.value;
  if (current.checked) next.checked = true;
  return {
    ok: true,
    state: {
      ...state,
      items: state.items.map((item) => (item.id === id ? next : item)),
    },
  };
}

export function removePet(state: AppState, id: string): AppState {
  return { ...state, items: state.items.filter((item) => item.id !== id) };
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function readTab(value: unknown): Status {
  if (value === "lista" || value === "visitada" || value === "lista_espera") return value;
  return "lista";
}

export function loadStoredTodo(): StoredTodo {
  const fallback = (): StoredTodo => ({ state: emptyState(), tab: "lista" });
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw === null) return fallback();
    const parsed: unknown = JSON.parse(raw);
    if (!isRecord(parsed) || !Array.isArray(parsed.items)) return fallback();
    const limit =
      typeof parsed.limit === "number" && Number.isInteger(parsed.limit) && parsed.limit >= 1 && parsed.limit <= MAX_LIMIT
        ? parsed.limit
        : 10;
    const items = parsed.items.flatMap((entry): Pet[] => {
      if (!isRecord(entry)) return [];
      const { id, name, status, number, checked } = entry;
      const normalized =
        status === "lista" || status === "visitada" || status === "lista_espera"
          ? status
          : status === "lista_negra"
            ? "lista_espera"
            : null;
      if (typeof id !== "string" || typeof name !== "string" || normalized === null) return [];
      const pet: Pet = { id, name, status: normalized };
      if (typeof number === "number" && Number.isInteger(number) && number >= 1 && number <= 999) {
        pet.number = number;
      }
      if (checked === true && normalized === "lista") pet.checked = true;
      return [pet];
    });
    return { state: { items, limit }, tab: readTab(parsed.tab) };
  } catch {
    return fallback();
  }
}

export function saveStoredTodo(stored: StoredTodo): void {
  try {
    window.localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({ items: stored.state.items, limit: stored.state.limit, tab: stored.tab }),
    );
  } catch {
    /* Quota or private mode: the session keeps working with the data in memory. */
  }
}
