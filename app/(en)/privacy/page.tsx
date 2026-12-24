import type { Metadata } from "next";
import Link from "next/link";
import { gaMeasurementId } from "@/lib/google-analytics";
import { breadcrumbs, jsonLd } from "@/lib/schema";
import { PublicFooter, publicStyles as s } from "@/components/public-site";
import { socialImages } from "@/lib/root-metadata";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description: "Cendar Lab privacy notice: project inquiries, handling of submitted data, optional analytics controls and access rights.",
  alternates: { canonical: "/privacy" },
  openGraph: {
    title: "Privacy Policy | Cendar Lab",
    description: "Cendar Lab privacy notice: project inquiries, handling of submitted data, optional analytics controls and access rights.",
    url: "/privacy",
    images: socialImages,
  },
  twitter: { card: "summary_large_image" },
};

export default function Privacy() {
  const schema = [
    breadcrumbs([["Privacy", "/privacy"]]),
  ];
  return <div className={s.shell}><main id="main" className="inner-page">
    <Link className="back-link" href="/">← Back to Cendar Lab</Link><h1>Privacy, plainly.</h1>
    <h2>Your project inquiry</h2>
    <p>Cendar Lab uses your name, email, company, process description, and any optional project details to review your request and manage the conversation. We record your permission to respond and the time of receipt. A random submission reference helps prevent duplicate requests.</p>
    <p>Contacting us does not subscribe you to a mailing list or authorize promotional SMS, advertising audiences, or outreach from other group businesses. Please do not include passwords, API keys, confidential documents, or sensitive personal information.</p>
    <h2>Optional interaction counts</h2>
    <p>If you allow analytics, the site records allowlisted actions such as page views, contact clicks, and received inquiries, with a broad source category such as Google or LinkedIn. First-party event payloads do not include form details, full URLs, IP addresses, browser fingerprints, or contact/submission identifiers.</p>
    {gaMeasurementId ? <p>Google Analytics is available only after your explicit analytics permission. We send inventoried public page paths and approved event names, not form fields, query strings, fragments or contact references. Google receives browser requests and technical information such as IP and browser data, and may store analytics cookies. This is not anonymous measurement. Advertising storage, ad user data, personalization and Google signals remain denied or disabled. See <a href="https://policies.google.com/privacy">Google’s privacy policy</a>.</p> : <p>No Google Analytics or Meta tag is enabled in this version.</p>}
    <p>Your analytics preference is stored in your browser. Use “Analytics preferences” below to accept, refuse, or withdraw permission for future collection. Withdrawal stops future application events and disables the Google measurement tag when configured; it does not undo earlier collection. Refusing analytics does not affect the contact form. Consent to first-party counts alone is not automatically reused if Google Analytics is later enabled.</p>
    <h2>Storage and access</h2>
    <p>Inquiries are stored privately for authorized handling of the project conversation. They are not available through a public lead list or export. Hosting infrastructure may produce separate access and security logs. Local development uses isolated synthetic records, not production contacts.</p>
    <h2>Questions, correction, or deletion</h2>
    <p>You can ask about your details, request a correction, or request deletion by replying in your project conversation or using the <Link href="/#project-inquiry" className="text-link">project inquiry form</Link>. Requests are reviewed in light of any applicable recordkeeping obligations. Do not include sensitive records in your request.</p>
  </main><PublicFooter /><script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(schema) }} /></div>;
}
