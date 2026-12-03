export function Icon({ name = "arrow", className = "" }: { name?: "arrow" | "code" | "layers" | "document" | "download" | "mail" | "plus" | "check" | "calendar" | "sparkles"; className?: string }) {
  const paths = {
    arrow: <><path d="M5 12h14M13 6l6 6-6 6" /></>,
    code: <><path d="m8 5-6 7 6 7m8-14 6 7-6 7m-3-16-2 18" /></>,
    layers: <><path d="m12 2 10 5-10 5L2 7l10-5ZM2 12l10 5 10-5M2 17l10 5 10-5" /></>,
    document: <><path d="M6 2h8l5 5v15H6V2Zm8 0v6h5M9 12h7m-7 4h5" /></>,
    download: <><path d="M12 2v13m-5-5 5 5 5-5M4 16v6h16v-6" /></>,
    mail: <><rect x="2" y="5" width="20" height="15" rx="3"/><path d="m3 6 9 7 9-7" /></>,
    plus: <><path d="M12 4v16M4 12h16" /></>,
    check: <><path d="M20 6 9 17l-5-5" /></>,
    calendar: <><rect x="3" y="4" width="18" height="18" rx="2" /><path d="M16 2v4M8 2v4M3 10h18" /></>,
    sparkles: <><path d="m12 3 1.912 5.885L20 10l-6.088 1.115L12 17l-1.912-5.885L4 10l6.088-1.115L12 3Z" /></>
  };
  return <svg className={className} width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{paths[name]}</svg>;
}
