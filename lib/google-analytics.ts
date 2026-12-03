import { events, sourceCategory } from "./intake";

/** Public identifier, not a credential. No fallback to a historical/unverified stream. */
export function validMeasurementId(value: unknown): string | null {
  return typeof value === "string" && /^G-[A-Z0-9]{10}$/.test(value) ? value : null;
}
export const gaMeasurementId = validMeasurementId(process.env.NEXT_PUBLIC_GA_ID);
const allowedOrigin = process.env.NEXT_PUBLIC_GA_ALLOWED_ORIGIN || "https://cendarlab.com";
export function isMeasurementOrigin(origin: string) { return origin === allowedOrigin; }
// The existing consent only covered first-party counts, not transfer to Google.
export const analyticsConsentKey = gaMeasurementId ? "cendar-analytics-consent-ga4-v1" : "cendar-analytics-consent-v2";
export const deniedConsent = { analytics_storage: "denied", ad_storage: "denied", ad_user_data: "denied", ad_personalization: "denied" } as const;

export function googleEvent(event: string, pathname: string, publicPaths: readonly string[], source: unknown) {
  if (!(events as readonly string[]).includes(event) || !publicPaths.includes(pathname)) return null;
  return {
    name: event === "lead_sent" ? "generate_lead" : event,
    params: {
      site_name: "cendar-lab", page_path: pathname,
      page_location: `https://cendarlab.com${pathname}`, page_title: "Cendar Lab", page_referrer: "",
      source_category: sourceCategory(source),
      // Do not let arbitrary UTM fields, click IDs or referrer URLs become campaign dimensions.
      campaign_source: sourceCategory(source), campaign_medium: "(not set)", campaign_name: "(not set)",
      campaign_id: "(not set)", campaign_term: "(not set)", campaign_content: "(not set)",
    },
  };
}

type GoogleWindow = Window & {
  dataLayer?: unknown[];
  gtag?: (...args: unknown[]) => void;
  [key: `ga-disable-${string}`]: boolean | undefined;
};
let started = false, loaded = false, active = false;
let pending: NonNullable<ReturnType<typeof googleEvent>>[] = [];

export function suspendGoogleAnalytics() {
  if (!gaMeasurementId || typeof window === "undefined") return;
  const browser = window as unknown as GoogleWindow;
  active = false;
  pending = [];
  browser[`ga-disable-${gaMeasurementId}`] = true;
  if (started) browser.gtag?.("consent", "update", deniedConsent);
}

/** Called only after explicit consent and only for an inventoried public route. */
export function sendGoogleAnalytics(event: NonNullable<ReturnType<typeof googleEvent>>) {
  if (!gaMeasurementId || typeof window === "undefined") return;
  if (!isMeasurementOrigin(location.origin)) { suspendGoogleAnalytics(); return; }
  try { if (localStorage.getItem(analyticsConsentKey) !== "yes") return; } catch { return; }
  const browser = window as unknown as GoogleWindow;
  browser[`ga-disable-${gaMeasurementId}`] = false;
  if (!started) {
    started = true;
    browser.dataLayer ||= [];
    browser.gtag = function () { browser.dataLayer!.push(arguments); };
    browser.gtag("consent", "default", deniedConsent);
    browser.gtag("set", "url_passthrough", false);
    browser.gtag("set", "ads_data_redaction", true);
    browser.gtag("js", new Date());
    browser.gtag("consent", "update", { ...deniedConsent, analytics_storage: "granted" });
    browser.gtag("config", gaMeasurementId, {
      ...event.params, send_page_view: false, ignore_referrer: true,
      allow_google_signals: false, allow_ad_personalization_signals: false,
      cookie_flags: "SameSite=Lax;Secure",
    });
    active = true;
    const script = document.createElement("script");
    script.id = "cendar-ga4";
    script.async = true;
    script.dataset.state = "loading";
    script.referrerPolicy = "origin";
    script.src = `https://www.googletagmanager.com/gtag/js?id=${gaMeasurementId}`;
    script.onload = () => {
      script.dataset.state = "loaded";
      loaded = true;
      let permitted = false;
      try { permitted = localStorage.getItem(analyticsConsentKey) === "yes"; } catch { /* fail closed */ }
      const buffered = pending;
      pending = [];
      if (!active || !permitted || browser[`ga-disable-${gaMeasurementId}`]) return;
      for (const item of buffered) browser.gtag?.("event", item.name, { ...item.params, send_to: gaMeasurementId });
    };
    script.onerror = () => {
      pending = [];
      loaded = false;
      started = false;
      active = false;
      browser[`ga-disable-${gaMeasurementId}`] = true;
      script.remove();
    };
    document.head.appendChild(script);
  } else if (!active) {
    active = true;
    browser.gtag?.("consent", "update", { ...deniedConsent, analytics_storage: "granted" });
  }
  if (loaded) browser.gtag?.("event", event.name, { ...event.params, send_to: gaMeasurementId });
  else pending.push(event);
}
