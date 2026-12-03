import { useLayoutEffect, useRef, useState } from "react";
import { loadStoredTodo, saveStoredTodo, type AppState, type Status, type StoredTodo } from "./state";

function snapshotOf(stored: StoredTodo): string {
  return JSON.stringify({ items: stored.state.items, limit: stored.state.limit, tab: stored.tab });
}

export function usePersistedTodo() {
  const [stored] = useState(loadStoredTodo);
  const [state, setState] = useState<AppState>(stored.state);
  const [tab, setTab] = useState<Status>(stored.tab);
  const seen = useRef<string | null>(null);

  useLayoutEffect(() => {
    const next = snapshotOf({ state, tab });
    if (seen.current === null || seen.current === next) {
      seen.current = next;
      return;
    }
    saveStoredTodo({ state, tab });
    seen.current = next;
  }, [state, tab]);

  return { state, setState, tab, setTab };
}
