import { SiteShell } from "@/components/site-shell";
export { metadata } from "@/lib/root-metadata";

/** Root layout of the Portuguese subtree: renders <html lang="pt-BR">. */
export default function PtRootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <SiteShell lang="pt-BR">{children}</SiteShell>;
}
