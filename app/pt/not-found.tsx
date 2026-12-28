import Link from "next/link";

export default function NaoEncontrada() {
  return <main id="main" className="wrap not-found"><h1>Esta página não existe.</h1><Link href="/pt" className="button">Ir para o início →</Link></main>;
}
