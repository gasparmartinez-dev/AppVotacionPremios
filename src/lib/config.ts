import { supabase } from "./supabase";

export async function getFechaResultados(): Promise<Date | null> {
  const { data } = await supabase
    .from("configuracion")
    .select("resultados_publicados_en")
    .eq("id", 1)
    .maybeSingle();

  return data?.resultados_publicados_en
    ? new Date(data.resultados_publicados_en)
    : null;
}