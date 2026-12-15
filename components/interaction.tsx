"use client";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { events, sourceCategory } from "@/lib/intake";
import { analyticsConsentKey as key, gaMeasurementId, googleEvent, sendGoogleAnalytics, suspendGoogleAnalytics } from "@/lib/google-analytics";
let sessionChoice: "yes" | "no" | undefined;
function consent() { if (sessionChoice) return sessionChoice === "yes"; try { return localStorage.getItem(key) === "yes"; } catch { return false; } }
let publicPaths: readonly string[] = [];
let lastPageView: string | undefined;
export function track(event: string, project?: string) {
  if (!publicPaths.includes(location.pathname)) { suspendGoogleAnalytics(); return; }
  if (!consent() || !(events as readonly string[]).includes(event)) return;
  if (event === "page_view") {
    if (lastPageView === location.pathname) return;
    lastPageView = location.pathname;
  }
  // First-party, allowlisted aggregate events only. No URL, lead ID, free-text UTM or PII.
  void fetch("/api/events", { method: "POST", headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ event, project: ["atlas", "logos", "gateway", "artemis", "arquimedes"].includes(project || "") ? project : undefined,
      source: sourceCategory(new URLSearchParams(location.search).get("utm_source") || "direct"), consent: true }), keepalive: true }).catch(() => {});
  const google = googleEvent(event, location.pathname, publicPaths, new URLSearchParams(location.search).get("utm_source") || "direct");
  if (google) sendGoogleAnalytics(google);
}
export function Interaction({ paths }: { paths: readonly string[] }) {
  const pathname = usePathname();
  const [show, setShow] = useState(false);
  const [storageError, setStorageError] = useState(false);
  const firstButton = useRef<HTMLButtonElement>(null);
  const trigger = useRef<HTMLElement | null>(null);
  useEffect(() => {
    publicPaths = paths;
    // oxlint-disable-next-line react/set-state-in-effect -- o efeito sincroniza o aviso com a rota e com o localStorage (sistemas externos), e roda uma vez por navegação
    if (!paths.includes(pathname)) { setShow(false); lastPageView = undefined; suspendGoogleAnalytics(); return; }
    try { if (localStorage.getItem(key) === null) setShow(true); } catch { setShow(true); }
    if (!consent()) suspendGoogleAnalytics();
    track("page_view");
    const click = (event: MouseEvent) => {
      if (!(event.target instanceof Element)) return;
      const element = event.target.closest<HTMLElement>("[data-track], [data-privacy-settings], [data-print]");
      if (element?.hasAttribute("data-privacy-settings")) { trigger.current = element; setShow(true); requestAnimationFrame(() => firstButton.current?.focus()); }
      if (element?.hasAttribute("data-print")) window.print();
      if (element?.dataset.track) track(element.dataset.track, element.dataset.project);
    };
    const storage = (event: StorageEvent) => {
      if (event.key !== key && event.key !== null) return;
      sessionChoice = undefined;
      if (!consent()) { lastPageView = undefined; suspendGoogleAnalytics(); }
    };
    document.addEventListener("click", click);
    window.addEventListener("storage", storage);
    return () => { document.removeEventListener("click", click); window.removeEventListener("storage", storage); };
  }, [pathname, paths]);
  function choose(value: "yes" | "no") {
    sessionChoice = value;
    try { localStorage.setItem(key, value); setStorageError(false); }
    catch {
      sessionChoice = "no";
      try { localStorage.removeItem(key); } catch { /* This tab still fails closed. */ }
      suspendGoogleAnalytics(); lastPageView = undefined;
      setStorageError(true); return;
    }
    setShow(false);
    if (value === "yes") track("page_view");
    else { lastPageView = undefined; suspendGoogleAnalytics(); }
    trigger.current?.focus();
  }
  if (!show) return null;
  if (pathname === "/pt" || pathname.startsWith("/pt/")) return <aside className="consent-banner" aria-label="Preferências de medição" lang="pt-BR">
    <p>{gaMeasurementId ? "Permitir medição própria e Google Analytics para contar visitas e pedidos? O Google pode usar cookies de medição e receber dados técnicos do navegador. O conteúdo do formulário não é enviado. Publicidade continua negada." : "Permitir contagem opcional de interações para melhorar o site? Dados de contato não entram."} Sua escolha não afeta o envio de pedidos. <Link href="/privacy">Detalhes (em inglês)</Link>.</p>
    {storageError && <p role="alert">Não foi possível salvar sua escolha. A medição opcional fica desligada nesta aba.</p>}
    <button ref={firstButton} onClick={() => choose("yes")}>Permitir medição</button>
    <button onClick={() => choose("no")}>Não, obrigado</button>
  </aside>;
  return <aside className="consent-banner" aria-label="Analytics preferences">
    <p>{gaMeasurementId ? "Allow first-party analytics and Google Analytics to measure visits and project inquiries? Google may use analytics cookies and receive technical browser data. Form details are not sent. Advertising consent remains denied." : "Allow optional interaction counts to help improve Cendar Lab? Contact details are not included."} Your choice does not affect project inquiries. <Link href="/privacy">Privacy details</Link>.</p>
    {storageError && <p role="alert">We could not save your preference. Optional collection is off in this tab. Check browser storage settings before returning.</p>}
    <button ref={firstButton} onClick={() => choose("yes")}>Allow analytics</button>
    <button onClick={() => choose("no")}>No thanks</button>
  </aside>;
}
