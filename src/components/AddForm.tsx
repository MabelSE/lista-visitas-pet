import { useRef, useState, type FormEvent } from "react";
import { sanitizeLevelInput } from "../lib/state";
import { IconPlus } from "./icons";

interface AddFormProps {
  onAdd: (name: string, level: number | null) => void;
  disabled: boolean;
}

export function AddForm({ onAdd, disabled }: AddFormProps) {
  const [name, setName] = useState("");
  const [level, setLevel] = useState("");
  const nameRef = useRef<HTMLInputElement>(null);

  function submit(event: FormEvent) {
    event.preventDefault();
    const nextName = name.trim();
    if (!nextName || disabled) return;
    onAdd(nextName, level ? Number(level) : null);
    setName("");
    setLevel("");
    nameRef.current?.focus();
  }

  return (
    <form onSubmit={submit}>
      <label className="name" style={{ display: "flex" }}>
        <span className="sr-only">Nombre del Pet</span>
        <input
          ref={nameRef}
          className="field name"
          placeholder="Nombre del Pet"
          value={name}
          maxLength={60}
          onChange={(event) => setName(event.target.value)}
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
        />
      </label>
      <button className="btn" type="submit" disabled={disabled || !name.trim()}>
        <IconPlus />
        {"Agregar"}
      </button>
    </form>
  );
}
