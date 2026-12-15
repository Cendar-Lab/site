/** Portuguese pages: the root layout keeps <html lang="en">, so this subtree declares its own language. */
export default function PtLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <div lang="pt-BR">{children}</div>;
}
