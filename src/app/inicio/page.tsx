import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import Cabecera from "@/components/header";
import { getUsuarioActual } from "@/lib/sesion";

export default async function Inicio() {
  const usuario = await getUsuarioActual();
  if (!usuario) redirect("/login");

  return (
    <main className="mx-auto flex min-h-screen max-w-md flex-col px-6 py-8">
      <Cabecera volverA="/login" />

      <section className="mt-12 flex-1">
        <p className="text-3xl">Bienvenido,</p>
        <h1 className="mt-2 break-words font-titulo text-7xl uppercase leading-none">
          {usuario.nombre}.
        </h1>

        <div className="mt-16 space-y-3">
          <Link
            href="/votar"
            className="block rounded-3xl bg-oro p-6 text-fondo transition active:scale-[0.98]"
          >
            <p className="text-xs font-bold uppercase tracking-widest">01 / Prohibido abstenerse</p>
            <div className="mt-4 flex items-center justify-between">
              <h2 className="font-titulo text-4xl">Ir a votar</h2>
              <ArrowUpRight size={24} />
            </div>
          </Link>

          <Link
            href="/resultados"
            className="block rounded-3xl border border-crema/20 bg-tarjeta p-6 transition active:scale-[0.98]"
          >
            <p className="text-xs font-bold uppercase tracking-widest text-crema/70">
              02 / Abre las urnas
            </p>
            <div className="mt-4 flex items-center justify-between">
              <h2 className="font-titulo text-4xl">Ver resultados</h2>
              <ArrowUpRight size={24} />
            </div>
          </Link>
        </div>

        <Link
          href="/premios"
          className="mt-6 flex items-center justify-between font-bold underline"
        >
          Ver premios en juego
          <ArrowRight size={22} />
        </Link>
      </section>

      <footer className="mt-8 border-t border-crema/15 pt-4 text-[11px] uppercase">
        TE ENTIENDO Y TE RESPETO.
      </footer>
    </main>
  );
}