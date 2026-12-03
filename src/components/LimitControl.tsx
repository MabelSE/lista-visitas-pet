import { useState } from "react";
import { LIMIT_PRESETS } from "../lib/state";

interface LimitControlProps {
  limit: number;
  used: number;
  onLimitChange: (limit: number) => void;
}

export function LimitControl({ limit, used, onLimitChange }: LimitControlProps) {
  const isCustom = !(LIMIT_PRESETS as readonly number[]).includes(limit);
  const [custom, setCustom] = useState(isCustom);
  const pct = Math.min(100, (used / limit) * 100);
  const full = used >= limit;

  return (
    <section className="limit" aria-label="Límite de la lista">
      <div className="limit-row">
        <span className="label">Límite de registros</span>
        <div className="seg" role="radiogroup" aria-label="Límite">
          {LIMIT_PRESETS.map((value) => (
            <button
              key={value}
              type="button"
              role="radio"
              aria-checked={!custom && limit === value}
              onClick={() => {
                setCustom(false);
                onLimitChange(value);
              }}
            >
              {value}
            </button>
          ))}
          <button
            type="button"
            role="radio"
            aria-checked={custom}
            onClick={() => setCustom(true)}
          >
            Otro
          </button>
        </div>
        {custom && (
          <label>
            <span className="sr-only">Límite personalizado</span>
            <input
              className="field custom"
              type="number"
              min={1}
              max={999}
              inputMode="numeric"
              value={limit}
              onChange={(event) => {
                const value = Number.parseInt(event.target.value, 10);
                if (value >= 1) onLimitChange(Math.min(999, value));
              }}
            />
          </label>
        )}
      </div>
      <div className="limit-row">
        <div
          className={full ? "bar full" : "bar"}
          style={{ flex: 1 }}
          role="progressbar"
          aria-valuemin={0}
          aria-valuemax={limit}
          aria-valuenow={used}
          aria-label="Uso de la lista"
        >
          <span style={{ width: `${pct}%` }} />
        </div>
        <span className="count">
          {used} / {limit}
        </span>
      </div>
      {used > limit && (
        <p className="warn">Tienes más registros que el nuevo límite. No podrás agregar hasta liberar espacio.</p>
      )}
    </section>
  );
}
