import { notFound, redirect } from "next/navigation";
import Cabecera from "@/components/header";
import ProgresoVotacion from "@/components/ProgresoVotacion";
import { getUsuarioActual } from "@/lib/sesion";
import { supabase } from "@/lib/supabase";
import FormularioVoto from "./FormularioVoto";

export default async function VotarPremio({
  params,
}: {
  params: Promise<{ orden: string }>;
}) {
  const { orden: ordenParam } = await params;
  const orden = Number(ordenParam);

  const usuario = await getUsuarioActual();
  if (!usuario) redirect("/login");
  if (usuario.votacion_cerrada_en) redirect("/votar/resumen");

  const { data: premios } = await supabase
    .from("premios")
    .select("id, nombre, orden")
    .order("orden");

  const indice = premios?.findIndex((p) => p.orden === orden) ?? -1;
  if (!premios || indice === -1) notFound();
  const premio = premios[indice];

  const [{ data: candidatos }, { data: usuarios }, { data: misVotos }] =
    await Promise.all([
      supabase.from("candidatos").select("id, usuario_id").eq("premio_id", premio.id),
      supabase.from("usuarios").select("id, nombre"),
      supabase
        .from("votos")
        .select("premio_id, puesto, candidato_id")
        .eq("usuario_id", usuario.id),
    ]);

  const opciones = (candidatos ?? [])
    .map((c) => ({
      id: c.id as number,
      nombre: (usuarios?.find((u) => u.id === c.usuario_id)?.nombre ?? "?") as string,
    }))
    .sort((a, b) => a.nombre.localeCompare(b.nombre, "es"));

  // Lo que ya votó en este premio (para precargar el formulario)
  const votosDelPremio = (misVotos ?? []).filter((v) => v.premio_id === premio.id);
  const inicial = [1, 2, 3].map((puesto) =>
    String(votosDelPremio.find((v) => v.puesto === puesto)?.candidato_id ?? "")
  );

  // Un premio está "votado" si tiene sus 3 puestos
  const progreso = premios.map((p) => ({
    orden: p.orden as number,
    votado: (misVotos ?? []).filter((v) => v.premio_id === p.id).length === 3,
  }));

  return (
    <main className="mx-auto flex min-h-screen max-w-md flex-col px-6 py-8">
      <Cabecera volverA="/inicio" />

      <div className="mt-6">
        <ProgresoVotacion premios={progreso} actual={orden} />
      </div>

      <section className="mt-10 flex-1">
        <p className="text-xs font-bold uppercase tracking-widest text-oro">
          Premio {indice + 1} de {premios.length}
        </p>
        <h1 className="mt-3 font-titulo text-5xl uppercase leading-[0.95]">
          {premio.nombre}
        </h1>
        <p className="mt-4 text-crema/80">
          Elige tu top 3. No puedes repetir a la misma persona.
        </p>

        <FormularioVoto
          key={premio.id}
          orden={orden}
          opciones={opciones}
          inicial={inicial}
          esPrimero={indice === 0}
          esUltimo={indice === premios.length - 1}
        />
      </section>
    </main>
  );
}