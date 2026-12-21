import { SiteShell } from "@/components/site-shell";
export { metadata } from "@/lib/root-metadata";

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <SiteShell lang="en">{children}</SiteShell>;
}
