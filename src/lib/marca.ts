export const MARCA = {
  titulo1: process.env.NEXT_PUBLIC_TITULO_1 ?? "Te entiendo",
  titulo2: process.env.NEXT_PUBLIC_TITULO_2 ?? "y te respeto",
  destacado: process.env.NEXT_PUBLIC_TITULO_DESTACADO ?? "Awards",
  edicion: process.env.NEXT_PUBLIC_EDICION ?? "2027",
};

export const NOMBRE_COMPLETO = `${MARCA.titulo1} ${MARCA.titulo2} ${MARCA.destacado}`;
export const MODO_DEMO = process.env.NEXT_PUBLIC_MODO_DEMO === "true";