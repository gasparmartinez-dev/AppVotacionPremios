"use server";

import { redirect } from "next/navigation";
import { supabase } from "@/lib/supabase";
import { getUsuarioActual } from "@/lib/sesion";

export async function guardarVoto(formData: FormData) {
  const usuario = await getUsuarioActual();
  if (!usuario) redirect("/login");
  if (usuario.votacion_cerrada_en) redirect("/votar/resumen");

  const orden = Number(formData.get("orden"));
  const direccion = formData.get("direccion");

  const { data: premios } = await supabase
    .from("premios")
    .select("id, orden")
    .order("orden");

  const i = premios?.findIndex((p) => p.orden === orden) ?? -1;
  if (!premios || i === -1) redirect("/votar");

  const premio = premios[i];
  const esUltimo = i === premios.length - 1;
  const destino =
    direccion === "anterior"
      ? `/votar/${premios[Math.max(i - 1, 0)].orden}`
      : esUltimo
        ? "/votar/resumen"
        : `/votar/${premios[i + 1].orden}`;

  // Top 3: tres ids válidos y distintos
  const picks = [1, 2, 3].map((n) => Number(formData.get(`puesto${n}`)));
  const completo =
    picks.every((id) => Number.isInteger(id) && id > 0) &&
    new Set(picks).size === 3;

  if (!completo) {
    // Para retroceder no hace falta el top 3; para avanzar, sí
    redirect(direccion === "anterior" ? destino : `/votar/${orden}`);
  }

  // Los tres candidatos deben pertenecer a este premio
  const { data: validos } = await supabase
    .from("candidatos")
    .select("id")
    .eq("premio_id", premio.id)
    .in("id", picks);

  if (!validos || validos.length !== 3) redirect(`/votar/${orden}`);

  // Reemplazar el top 3 anterior (si lo había) por el nuevo
  await supabase
    .from("votos")
    .delete()
    .eq("usuario_id", usuario.id)
    .eq("premio_id", premio.id);

  const { error } = await supabase.from("votos").insert(
    picks.map((candidato_id, idx) => ({
      usuario_id: usuario.id,
      premio_id: premio.id,
      candidato_id,
      puesto: idx + 1,
    }))
  );

  if (error) throw new Error("No se pudo guardar el voto");

  redirect(destino);
}

export async function confirmarVotacion() {
  const usuario = await getUsuarioActual();
  if (!usuario) redirect("/login");
  if (usuario.votacion_cerrada_en) redirect("/votar/resumen");

  const { data: premios } = await supabase.from("premios").select("id");
  const { data: votos } = await supabase
    .from("votos")
    .select("premio_id")
    .eq("usuario_id", usuario.id);

  const completo =
    !!premios?.length &&
    premios.every(
      (p) => (votos ?? []).filter((v) => v.premio_id === p.id).length === 3
    );

  if (!completo) redirect("/votar/resumen");

  await supabase
    .from("usuarios")
    .update({ votacion_cerrada_en: new Date().toISOString() })
    .eq("id", usuario.id)
    .is("votacion_cerrada_en", null);

  redirect("/votar/resumen");
}