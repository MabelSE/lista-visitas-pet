import { useState } from "react";
import type { Status } from "../lib/state";

const TABS: Array<{ id: Status; label: string }> = [
  { id: "lista", label: "Lista" },
  { id: "visitada", label: "Visitadas" },
  { id: "lista_espera", label: "Lista de espera" },
];

interface HeaderProps {
  tab: Status;
  counts: Record<Status, number>;
  onChange: (tab: Status) => void;
}

function Logo() {
  const [failed, setFailed] = useState(false);
  if (failed) {
    return (
      <span className="logo" aria-hidden="true">
        B
      </span>
    );
  }
  return <img className="logo" src="./logo.png" alt="Logo de Bitácora" onError={() => setFailed(true)} />;
}

export function Header({ tab, counts, onChange }: HeaderProps) {
  return (
    <header className="nav">
      <div className="brand">
        <Logo />
        <span>Mabela's List</span>
      </div>
      <nav aria-label="Secciones">
        <div className="tabs" role="tablist">
          {TABS.map((item) => (
            <button
              key={item.id}
              type="button"
              role="tab"
              className="tab"
              aria-selected={tab === item.id}
              onClick={() => onChange(item.id)}
            >
              {item.label}
              <span className="pill">{counts[item.id]}</span>
            </button>
          ))}
        </div>
      </nav>
    </header>
  );
}
