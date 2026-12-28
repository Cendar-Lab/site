import { notFound } from "next/navigation";

/** Endereço em /pt que não existe: sem esta rota, o Next mostra a página 404 geral, em inglês. */
export default function Resto() {
  notFound();
}
