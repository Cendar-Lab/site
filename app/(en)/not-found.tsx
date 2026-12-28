import Link from "next/link";

export default function NotFound() {
  return <main id="main" className="wrap not-found"><h1>This page doesn’t exist.</h1><Link href="/" className="button">Go to the home page →</Link></main>;
}
