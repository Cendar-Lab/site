import Link from "next/link";
import { SiteShell } from "@/components/site-shell";
export { metadata } from "@/lib/root-metadata";

/** Used for URLs that match no route: with two root layouts there is no single layout to wrap a 404. */
export default function GlobalNotFound() {
  return <SiteShell lang="en"><main id="main" className="wrap not-found"><span className="eyebrow">404 / PAGE NOT FOUND</span><h1>Let’s get you back.</h1><p>This page isn’t part of the current portfolio.</p><Link href="/" className="button">Back to portfolio →</Link></main></SiteShell>;
}
