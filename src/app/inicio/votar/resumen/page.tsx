import Link from "next/link";
import { redirect } from "next/navigation";
import { Check } from "lucide-react";
import Cabecera from "@/components/header";
import { getUsuarioActual } from "@/lib/sesion";
import { supabase } from "@/lib/supabase";
import { confirmarVotacion } from "../actions";

export default async function Resumen() {
  const usuario = await getUsuarioActual();
  if (!usuario) redirect("/login");

  const cerrada = Boolean(usuario.votacion_cerrada_en);

  const [{ data: premios }, { data: candidatos }, { data: usuarios }, { data: votos }] =
    await Promise.all([
      supabase.from("premios").select("id, nombre, orden").order("orden"),
      supabase.from("candidatos").select("id, usuario_id"),
      supabase.from("usuarios").select("id, nombre"),
      supabase
        .from("votos")
        .select("premio_id, puesto, candidato_id")
        .eq("usuario_id", usuario.id),
    ]);

  function nombreDe(candidatoId: number): string {
    const candidato = candidatos?.find((c) => c.id === candidatoId);
    return usuarios?.find((u) => u.id === candidato?.usuario_id)?.nombre ?? "?";
  }

  const filas = (premios ?? []).map((p) => {
    const top = [1, 2, 3].map((puesto) => {
      const voto = votos?.find((v) => v.premio_id === p.id && v.puesto === puesto);
      return voto ? nombreDe(voto.candidato_id) : null;
    });
    return { ...p, top, completo: top.every(Boolean) };
  });

  const pendientes = filas.filter((f) => !f.completo);

  return (
    <main className="mx-auto flex min-h-screen max-w-md flex-col px-6 py-8">
      <Cabecera volverA={cerrada ? "/inicio" : "/votar"} />

      <section className="mt-12 flex-1">
        <h1 className="font-titulo text-6xl uppercase leading-[0.95]">
          Tu
          <br />
          votación
        </h1>

        {cerrada ? (
          <p className="mt-6 flex items-center gap-2 rounded-2xl bg-oro px-4 py-3 font-bold text-fondo">
            <Check size={20} />
            Votación enviada. Ya no se puede modificar.
          </p>
        ) : (
          <p className="mt-6 text-lg leading-snug">
            Revísala con calma. Cuando la envíes, no podrás cambiarla.
          </p>
        )}

        <ul className="mt-10 space-y-3">
          {filas.map((f, i) => (
            <li key={f.id} className="rounded-3xl border border-crema/20 bg-tarjeta p-5">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="text-xs font-bold uppercase tracking-widest text-oro">
                    Premio {String(i + 1).padStart(2, "0")}
                  </p>
                  <h2 className="mt-1 font-titulo text-2xl uppercase">{f.nombre}</h2>
                </div>
                {!cerrada && (
                  <Link
                    href={`/votar/${f.orden}`}
                    className="shrink-0 text-sm font-bold underline underline-offset-4"
                  >
                    Editar
                  </Link>
                )}
              </div>

              <ol className="mt-4 space-y-1">
                {f.top.map((nombre, idx) => (
                  <li key={idx} className="flex gap-3">
                    <span className="w-8 font-bold text-oro">{idx + 1}.º</span>
                    {nombre ? (
                      <span className="font-bold">{nombre}</span>
                    ) : (
                      <span className="text-red-400">Sin votar</span>
                    )}
                  </li>
                ))}
              </ol>
            </li>
          ))}
        </ul>

        <div className="mt-8">
          {cerrada ? (
            <Link
              href="/inicio"
              className="block rounded-2xl bg-oro px-6 py-5 text-center text-lg font-bold text-fondo"
            >
              Volver al inicio
            </Link>
          ) : pendientes.length > 0 ? (
            <>
              <p className="mb-3 text-red-400">
                Te faltan {pendientes.length}{" "}
                {pendientes.length === 1 ? "premio" : "premios"} por votar.
              </p>
              <Link
                href={`/votar/${pendientes[0].orden}`}
                className="block rounded-2xl bg-oro px-6 py-5 text-center text-lg font-bold text-fondo"
              >
                Completar votación
              </Link>
            </>
          ) : (
            <form action={confirmarVotacion}>
              <button
                type="submit"
                className="w-full rounded-2xl bg-oro px-6 py-5 text-lg font-bold text-fondo"
              >
                Confirmar y enviar votación
              </button>
            </form>
          )}
        </div>
      </section>

      <footer className="mt-8 border-t border-crema/15 pt-4 text-[11px] uppercase">
        Mucho cariño. Cero objetividad.
      </footer>
    </main>
  );
}