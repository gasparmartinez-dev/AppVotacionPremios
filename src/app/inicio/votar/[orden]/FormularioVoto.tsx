"use client";

import { useState } from "react";
import { useFormStatus } from "react-dom";
import { ArrowLeft, ArrowRight, ChevronDown } from "lucide-react";
import { guardarVoto } from "../actions";

type Opcion = { id: number; nombre: string };

function Botones({ esPrimero, esUltimo }: { esPrimero: boolean; esUltimo: boolean }) {
  const { pending } = useFormStatus();

  return (
    <div className={`grid gap-3 ${esPrimero ? "grid-cols-1" : "grid-cols-2"}`}>
      {!esPrimero && (
        <button
          type="submit"
          name="direccion"
          value="anterior"
          formNoValidate
          disabled={pending}
          className="flex items-center justify-center gap-2 rounded-2xl border border-crema/20 bg-tarjeta px-4 py-4 font-bold disabled:opacity-60"
        >
          <ArrowLeft size={20} />
          Anterior
        </button>
      )}
      <button
        type="submit"
        name="direccion"
        value="siguiente"
        disabled={pending}
        className="flex items-center justify-between rounded-2xl bg-oro px-5 py-4 font-bold text-fondo disabled:opacity-60"
      >
        {esUltimo ? "Ver resumen" : "Siguiente"}
        <ArrowRight size={20} />
      </button>
    </div>
  );
}

export default function FormularioVoto({
  orden,
  opciones,
  inicial,
  esPrimero,
  esUltimo,
}: {
  orden: number;
  opciones: Opcion[];
  inicial: string[];
  esPrimero: boolean;
  esUltimo: boolean;
}) {
  const [sel, setSel] = useState<string[]>(inicial);

  function cambiar(i: number, valor: string) {
    setSel((actual) => actual.map((v, j) => (j === i ? valor : v)));
  }

  return (
    <form action={guardarVoto} className="mt-8 space-y-5">
      <input type="hidden" name="orden" value={orden} />

      {[0, 1, 2].map((i) => (
        <div key={i}>
          <label
            htmlFor={`puesto${i + 1}`}
            className="text-[11px] font-bold uppercase tracking-widest text-oro"
          >
            {i + 1}.º puesto
          </label>
          <div className="relative mt-2">
            <select
              id={`puesto${i + 1}`}
              name={`puesto${i + 1}`}
              required
              value={sel[i]}
              onChange={(e) => cambiar(i, e.target.value)}
              className="w-full appearance-none rounded-2xl border border-crema/20 bg-tarjeta px-5 py-4 text-lg font-bold"
            >
              <option value="" disabled className="bg-fondo">
                Elige a alguien
              </option>
              {opciones.map((o) => (
                <option
                  key={o.id}
                  value={o.id}
                  disabled={sel.some((v, j) => j !== i && v === String(o.id))}
                  className="bg-fondo"
                >
                  {o.nombre}
                </option>
              ))}
            </select>
            <ChevronDown
              size={20}
              className="pointer-events-none absolute right-5 top-1/2 -translate-y-1/2"
            />
          </div>
        </div>
      ))}

      <Botones esPrimero={esPrimero} esUltimo={esUltimo} />
    </form>
  );
}