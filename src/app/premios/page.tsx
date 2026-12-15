import { redirect } from "next/navigation";
import Cabecera from "@/components/header";
import { getUsuarioActual } from "@/lib/sesion";
import { supabase } from "@/lib/supabase";

// ✏️ Aquí escribes tus textos. Cada elemento es un párrafo.
const PARRAFOS = [
  "Esta es la página para la votación de los premios de 2027.",
  "En cada premio votarás un TOP 3 para ese premio. El primero suma 3 puntos, el segundo 2 y el tercero 1.",
  "El 1 de Enero de 2027, a la 1:00 am, se publican los resultados.",
];

export default async function Premios() {
  const usuario = await getUsuarioActual();
  if (!usuario) redirect("/login");

  const { data: premios, error } = await supabase
    .from("premios")
    .select("id, nombre, orden")
    .order("orden");

  return (
    <main className="mx-auto flex min-h-screen max-w-md flex-col px-6 py-8">
      <Cabecera volverA="/inicio" />

      <section className="mt-12 flex-1">
        <h1 className="font-titulo text-6xl uppercase leading-[0.95]">
          Cómo
          <br />
          funciona
        </h1>

        <div className="mt-6 space-y-4 text-lg leading-snug">
          {PARRAFOS.map((texto, i) => (
            <p key={i}>{texto}</p>
          ))}
        </div>

        <h2 className="mt-14 font-titulo text-4xl uppercase text-oro">
          Premios en juego
        </h2>

        {error && (
          <p className="mt-6 text-red-400">No se pudieron cargar los premios.</p>
        )}

        {premios?.length === 0 && (
          <p className="mt-6 text-crema/70">Todavía no hay premios.</p>
        )}

        <ol className="mt-6 divide-y divide-crema/15 border-y border-crema/15">
          {premios?.map((premio, i) => (
            <li key={premio.id} className="flex items-baseline gap-4 py-4">
              <span className="w-8 text-sm font-bold text-oro">
                {String(i + 1).padStart(2, "0")}
              </span>
              <span className="text-lg font-bold">{premio.nombre}</span>
            </li>
          ))}
        </ol>
      </section>

      <footer className="mt-8 border-t border-crema/15 pt-4 text-[11px] uppercase">
        Mucho cariño. Cero objetividad.
      </footer>
    </main>
  );
}