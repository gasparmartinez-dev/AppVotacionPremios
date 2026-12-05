import Link from "next/link";

type Item = { orden: number; votado: boolean };

export default function ProgresoVotacion({
  premios,
  actual,
}: {
  premios: Item[];
  actual: number;
}) {
  const hechos = premios.filter((p) => p.votado).length;

  return (
    <div>
      <div className="flex items-center justify-between text-xs font-bold uppercase tracking-widest text-crema/70">
        <span>Progreso</span>
        <span>
          {hechos} de {premios.length}
        </span>
      </div>

      <div className="mt-3 flex flex-wrap gap-2">
        {premios.map((p, i) => (
          <Link
            key={p.orden}
            href={`/votar/${p.orden}`}
            aria-label={`Premio ${i + 1}${p.votado ? " (votado)" : ""}`}
            className={`flex h-7 w-7 items-center justify-center rounded-full border-2 border-oro text-[10px] font-bold ${
              p.votado ? "bg-oro text-fondo" : "text-oro"
            } ${p.orden === actual ? "ring-2 ring-crema ring-offset-2 ring-offset-fondo" : ""}`}
          >
            {i + 1}
          </Link>
        ))}
      </div>
    </div>
  );
}