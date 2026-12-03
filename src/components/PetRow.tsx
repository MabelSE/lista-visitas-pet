import { useEffect, useRef, useState, type FormEvent } from "react";
import { sanitizeLevelInput, type Pet, type Status } from "../lib/state";
import { IconBack, IconCheck, IconTrash, IconWait, IconX } from "./icons";

interface PetRowProps {
  item: Pet;
  tab: Status;
  canRestore: boolean;
  onToggle: (id: string) => void;
  onWait: (id: string) => void;
  onRestore: (id: string) => void;
  onDelete: (id: string) => void;
  onUpdate: (id: string, name: string, level: string) => boolean;
}

export function PetRow({ item, tab, canRestore, onToggle, onWait, onRestore, onDelete, onUpdate }: PetRowProps) {
  const statusClass = item.status === "lista_espera" ? "espera" : item.status;
  const marked = tab === "lista" && item.checked === true;
  const [editing, setEditing] = useState(false);
  const [name, setName] = useState(item.name);
  const [level, setLevel] = useState(item.number === undefined ? "" : String(item.number));
  const nameRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (editing) nameRef.current?.focus();
  }, [editing]);

  function beginEdit() {
    setName(item.name);
    setLevel(item.number === undefined ? "" : String(item.number));
    setEditing(true);
  }

  function cancelEdit() {
    setEditing(false);
  }

  function save(event: FormEvent) {
    event.preventDefault();
    if (onUpdate(item.id, name, level)) setEditing(false);
  }

  if (editing) {
    return (
      <li className={statusClass}>
        <form onSubmit={save}>
          <label className="name" style={{ display: "flex" }}>
            <span className="sr-only">Nombre del Pet</span>
            <input
              ref={nameRef}
              className="field name"
              placeholder="Nombre del Pet"
              value={name}
              maxLength={60}
              onChange={(event) => setName(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === "Escape") cancelEdit();
              }}
              required
            />
          </label>
          <label className="level" style={{ display: "flex" }}>
            <span className="sr-only">Nivel (opcional, 1 a 999)</span>
            <input
              className="field level"
              type="number"
              min={1}
              max={999}
              inputMode="numeric"
              placeholder="nivel"
              value={level}
              onChange={(event) => setLevel(sanitizeLevelInput(event.target.value))}
              onKeyDown={(event) => {
                if (event.key === "Escape") cancelEdit();
              }}
            />
          </label>
          <button className="icon-btn" type="submit" title="Guardar" aria-label={`Guardar cambios de ${item.name}`}>
            <IconCheck />
          </button>
          <button
            className="icon-btn"
            type="button"
            title="Cancelar"
            aria-label={`Cancelar edición de ${item.name}`}
            onClick={cancelEdit}
          >
            <IconX />
          </button>
        </form>
      </li>
    );
  }

  return (
    <li className={marked ? `${statusClass} marked` : statusClass}>
      {tab !== "lista_espera" && (
        <input
          type="checkbox"
          className="check"
          checked={tab === "visitada" || marked}
          disabled={tab === "visitada" && !canRestore}
          aria-label={
            tab === "visitada"
              ? `Desmarcar ${item.name} como visitada`
              : marked
                ? `Desmarcar ${item.name}`
                : `Marcar ${item.name}`
          }
          onChange={() => (tab === "visitada" ? onRestore(item.id) : onToggle(item.id))}
        />
      )}
      <div className="info">
        <span
          className="txt"
          role="button"
          tabIndex={0}
          title="Editar"
          style={{ cursor: "pointer" }}
          aria-label={`Editar ${item.name}`}
          onClick={beginEdit}
          onKeyDown={(event) => {
            if (event.key === "Enter" || event.key === " ") {
              event.preventDefault();
              beginEdit();
            }
          }}
        >
          {item.name}
        </span>
        {item.number !== undefined && <span className="badge">Nv. {item.number}</span>}
      </div>
      {tab === "lista" && (
        <button
          className="icon-btn wait"
          type="button"
          title="Mandar a lista de espera"
          aria-label={`Mandar ${item.name} a lista de espera`}
          onClick={() => onWait(item.id)}
        >
          <IconWait />
        </button>
      )}
      {tab === "lista_espera" && (
        <button
          className="icon-btn back"
          type="button"
          disabled={!canRestore}
          title={canRestore ? "Devolver a la lista" : "La lista está llena"}
          aria-label={`Devolver ${item.name} a la lista`}
          onClick={() => onRestore(item.id)}
        >
          <IconBack />
        </button>
      )}
      <button
        className="icon-btn"
        type="button"
        title="Eliminar"
        aria-label={`Eliminar ${item.name}`}
        onClick={() => onDelete(item.id)}
      >
        <IconTrash />
      </button>
    </li>
  );
}
