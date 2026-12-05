import { redirect } from "next/navigation";
import { getUsuarioActual } from "@/lib/sesion";
import { supabase } from "@/lib/supabase";

export default async function Votar() {
  const usuario = await getUsuarioActual();
  if (!usuario) redirect("/login");
  if (usuario.votacion_cerrada_en) redirect("/votar/resumen");

  const { data: premios } = await supabase
    .from("premios")
    .select("id, orden")
    .order("orden");

  if (!premios?.length) redirect("/inicio");

  const { data: votos } = await supabase
    .from("votos")
    .select("premio_id")
    .eq("usuario_id", usuario.id);

  const pendiente = premios.find(
    (p) => (votos ?? []).filter((v) => v.premio_id === p.id).length < 3
  );

  redirect(pendiente ? `/votar/${pendiente.orden}` : "/votar/resumen");
}