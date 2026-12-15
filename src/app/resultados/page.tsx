import Link from "next/link";
import { redirect } from "next/navigation";
import Cabecera from "@/components/header";
import { getFechaResultados } from "@/lib/config";
import { getUsuarioActual } from "@/lib/sesion";
import { supabase } from "@/lib/supabase";

const PUNTOS: Record<number, number> = { 1: 3, 2: 2, 3: 1 };

function formatearFecha(fecha: Date) {
  return new Intl.DateTimeFormat("es-ES", {
    dateStyle: "long",
    timeStyle: "short",
    timeZone: "Europe/Madrid",
  }).format(fecha);
}

export default async function Resultados() {
  const usuario = await getUsuarioActual();
  if (!usuario) redirect("/login");

  const fecha = await getFechaResultados();
  const publicado = fecha !== null && new Date() >= fecha;

  // Antes de la fecha NO se consulta ni un solo voto
  if (!publicado) {
    return (
      <main className="mx-auto flex min-h-screen max-w-md flex-col px-6 py-8">
        <Cabecera volverA="/inicio" />

        <section className="mt-12 flex-1">
          <h1 className="font-titulo text-6xl uppercase leading-[0.95]">
            El
            <br />
            veredicto
          </h1>

          <p className="mt-6 text-lg leading-snug">
            {fecha ? (
              <>
                Los resultados se publicarán el{" "}
                <strong className="text-oro">{formatearFecha(fecha)}</strong>.
              </>
            ) : (
              "Todavía no hay fecha de publicación."
            )}
          </p>

          {!usuario.votacion_cerrada_en && (
            <Link
              href="/votar"
              className="mt-10 block rounded-2xl bg-oro px-6 py-5 text-center text-lg font-bold text-fondo"
            >
              Aún no has votado: ir a votar
            </Link>
          )}
        </section>

        <footer className="mt-8 border-t border-crema/15 pt-4 text-[11px] uppercase">
          Mucho cariño. Cero objetividad.
        </footer>
      </main>
    );
  }

  const [{ data: premios }, { data: candidatos }, { data: usuarios }, { data: votos }] =
    await Promise.all([
      supabase.from("premios").select("id, nombre, orden").order("orden"),
      supabase.from("candidatos").select("id, premio_id, usuario_id"),
      supabase.from("usuarios").select("id, nombre, votacion_cerrada_en"),
      // Ojo: Supabase devuelve como máximo 1000 filas por consulta.
      // Con 10 premios y menos de ~30 personas sobra.
      supabase.from("votos").select("usuario_id, premio_id, puesto, candidato_id"),
    ]);

  // Solo cuentan las votaciones confirmadas
  const cerrados = new Set(
    (usuarios ?? []).filter((u) => u.votacion_cerrada_en).map((u) => u.id)
  );
  const votosValidos = (votos ?? []).filter((v) => cerrados.has(v.usuario_id));

  const resultados = (premios ?? []).map((p) => {
    const ranking = (candidatos ?? [])
      .filter((c) => c.premio_id === p.id)
      .map((c) => {
        const suyos = votosValidos.filter((v) => v.candidato_id === c.id);
        return {
          nombre: (usuarios?.find((u) => u.id === c.usuario_id)?.nombre ?? "?") as string,
          puntos: suyos.reduce((suma, v) => suma + (PUNTOS[v.puesto] ?? 0), 0),
          primeros: suyos.filter((v) => v.puesto === 1).length,
        };
      })
      .filter((c) => c.puntos > 0)
      .sort(
        (a, b) =>
          b.puntos - a.puntos ||
          b.primeros - a.primeros ||
          a.nombre.localeCompare(b.nombre, "es")
      );

    return { ...p, top: ranking.slice(0, 3) };
  });

  return (
    <main className="mx-auto flex min-h-screen max-w-md flex-col px-6 py-8">
      <Cabecera volverA="/inicio" />

      <section className="mt-12 flex-1">
        <h1 className="font-titulo text-6xl uppercase leading-[0.95]">
          El
          <br />
          veredicto
        </h1>
        <p className="mt-6 text-lg leading-snug">
          Han votado {cerrados.size} de {usuarios?.length ?? 0}.
          <br />
          <span className="text-crema/70">
            3 puntos por un 1.º puesto, 2 por un 2.º y 1 por un 3.º.
          </span>
        </p>

        <ul className="mt-10 space-y-3">
          {resultados.map((r, i) => (
            <li key={r.id} className="rounded-3xl border border-crema/20 bg-tarjeta p-5">
              <p className="text-xs font-bold uppercase tracking-widest text-oro">
                Premio {String(i + 1).padStart(2, "0")}
              </p>
              <h2 className="mt-1 font-titulo text-2xl uppercase">{r.nombre}</h2>

              {r.top.length === 0 ? (
                <p className="mt-4 text-crema/70">Sin votos.</p>
              ) : (
                <ol className="mt-4 space-y-2">
                  {r.top.map((c, idx) => (
                    <li
                      key={idx}
                      className={`flex items-baseline gap-3 ${idx === 0 ? "text-oro" : ""}`}
                    >
                      <span className="w-8 font-bold">{idx + 1}.º</span>
                      <span className="flex-1 text-lg font-bold">{c.nombre}</span>
                      <span className="text-sm">{c.puntos} pts</span>
                    </li>
                  ))}
                </ol>
              )}
            </li>
          ))}
        </ul>
      </section>

      <footer className="mt-8 border-t border-crema/15 pt-4 text-[11px] uppercase">
        Mucho cariño. Cero objetividad.
      </footer>
    </main>
  );
}