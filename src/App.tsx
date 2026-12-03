import { useState } from "react";
import { AddForm } from "./components/AddForm";
import { Header } from "./components/Header";
import { LimitControl } from "./components/LimitControl";
import { PetRow } from "./components/PetRow";
import { IconChecks } from "./components/icons";
import { usePersistedTodo } from "./lib/usePersistedTodo";
import {
  addPet,
  countStatus,
  hasRoom,
  moveMarkedToVisited,
  movePet,
  removePet,
  toggleChecked,
  updatePet,
  type Status,
} from "./lib/state";

const SUBS: Record<Status, string> = {
  lista: "Pets pendientes por visitar",
  visitada: "Pets que ya visitaste",
  lista_espera: "Pets apartados para más tarde",
};

const EMPTY: Record<Status, string> = {
  lista: "Aún no hay pets en la lista. Agrega el primero arriba.",
  visitada: "Todavía no has marcado ningún pet como visitado.",
  lista_espera: "La lista de espera está vacía.",
};

const TAB_LABEL: Record<Status, string> = {
  lista: "Lista",
  visitada: "Visitadas",
  lista_espera: "Lista de espera",
};

export default function App() {
  const { state, setState, tab, setTab } = usePersistedTodo();
  const [error, setError] = useState<string | null>(null);

  const counts: Record<Status, number> = {
    lista: countStatus(state.items, "lista"),
    visitada: countStatus(state.items, "visitada"),
    lista_espera: countStatus(state.items, "lista_espera"),
  };
  const room = hasRoom(state.items, state.limit);
  const shown = state.items.filter((item) => item.status === tab);
  const marked = state.items.filter((item) => item.status === "lista" && item.checked).length;

  function handleAdd(name: string, level: number | null) {
    const result = addPet(state, name, level === null ? "" : String(level));
    if (!result.ok) {
      setError(result.error);
      return;
    }
    setState(result.state);
    setError(null);
  }

  function handleMove(id: string, status: Status) {
    const result = movePet(state, id, status);
    if (!result.ok) {
      setError(result.error);
      return;
    }
    setState(result.state);
    setError(null);
  }

  function handleUpdate(id: string, name: string, level: string) {
    const result = updatePet(state, id, name, level);
    if (!result.ok) {
      setError(result.error);
      return false;
    }
    setState(result.state);
    setError(null);
    return true;
  }

  return (
    <>
      <Header
        tab={tab}
        counts={counts}
        onChange={(next) => {
          setTab(next);
          setError(null);
        }}
      />
      <main>
        <section className="card" aria-labelledby="titulo">
          <div>
            <h1 id="titulo">Lista de visitas</h1>
            <p className="sub">{SUBS[tab]}</p>
          </div>
          {tab === "lista" && (
            <>
              <AddForm onAdd={handleAdd} disabled={!room} />
              <LimitControl
                limit={state.limit}
                used={counts.lista}
                onLimitChange={(limit) => {
                  setState((current) => ({ ...current, limit }));
                  setError(null);
                }}
              />
            </>
          )}
          <img className="watermark" src="/MabelachanLogo.png" alt="" />
          {shown.length === 0 ? (
            <p className="empty">{EMPTY[tab]}</p>
          ) : (
            <div className="list-block">
              <ul aria-label={TAB_LABEL[tab]}>
                {shown.map((item) => (
                  <PetRow
                    key={item.id}
                    item={item}
                    tab={tab}
                    canRestore={room}
                    onToggle={(id) => setState((current) => toggleChecked(current, id))}
                    onWait={(id) => handleMove(id, "lista_espera")}
                    onRestore={(id) => handleMove(id, "lista")}
                    onDelete={(id) => {
                      setState((current) => removePet(current, id));
                      setError(null);
                    }}
                    onUpdate={handleUpdate}
                  />
                ))}
              </ul>
              {tab === "lista" && (
                <div className={marked > 0 ? "move-slot open" : "move-slot"} aria-hidden={marked === 0}>
                  <div>
                    <div className="move-bar">
                      <span className="move-note">
                        {marked === 1 ? "1 mascota marcada" : `${marked} mascotas marcadas`}
                      </span>
                      <button
                        type="button"
                        className="btn move-btn"
                        tabIndex={marked > 0 ? 0 : -1}
                        onClick={(event) => {
                          setState((current) => moveMarkedToVisited(current));
                          setError(null);
                          event.currentTarget.blur();
                        }}
                      >
                        <IconChecks />
                        {`Mover a visitadas (${marked})`}
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}
          {error && (
            <p className="warn" role="alert">
              {error}
            </p>
          )}
          {tab !== "lista" && !room && shown.length > 0 && (
            <p className="warn">
              La lista está llena ({counts.lista}/{state.limit}). Libera espacio para devolver pets.
            </p>
          )}
        </section>
      </main>
    </>
  );
}
