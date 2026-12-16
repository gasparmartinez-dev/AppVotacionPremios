import { MODO_DEMO } from "@/lib/marca";

export default function BannerDemo() {
  if (!MODO_DEMO) return null;

  return (
    <div className="bg-oro px-4 py-2 text-center text-xs font-bold uppercase tracking-widest text-fondo">
      Versión demo · datos ficticios
    </div>
  );
}