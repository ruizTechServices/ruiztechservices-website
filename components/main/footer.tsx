import Link from "next/link";
import { Brand } from "@/components/main/Brand";
import { site } from "@/lib/content/site";
import { services } from "@/lib/content/services";

export function Footer() {
  return (
    <footer className="site-footer">
      <div className="wrap">
        <div className="footer-top">
          <div>
            <Link href="/">
              <Brand />
            </Link>
            <p>
              New York City &amp; remote
              <br />
              English &amp; Español
            </p>
            <a href={`mailto:${site.email}`}>{site.email}</a>
          </div>
          <nav aria-label="Services">
            {services.map(({ id, title, href }) => (
              <Link key={id} href={href}>
                {title}
              </Link>
            ))}
          </nav>
          <nav aria-label="Footer navigation">
            <Link href="/services">Services &amp; pricing</Link>
            <Link href="/projects">Selected work</Link>
            <Link href="/about_us">About us</Link>
            <Link href="/contact">Contact</Link>
          </nav>
        </div>
        <div className="footer-bottom">
          <p>
            © {new Date().getFullYear()} {site.legalName}. All rights reserved.
          </p>
          <div>
            <Link href="/privacy">Privacy</Link>
            <Link href="/terms">Terms</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
