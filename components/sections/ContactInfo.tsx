import { ArrowUpRight, Languages, Mail, MapPin } from "lucide-react";
import { site } from "@/lib/content/site";
import styles from "@/components/forms/contact.module.css";

export function ContactInfo() {
  return (
    <aside className={styles.details} aria-label="Contact details">
      <a href={`mailto:${site.email}`}>
        <Mail aria-hidden size={19} />
        {site.email}
        <ArrowUpRight aria-hidden size={16} />
      </a>
      <p>
        <MapPin aria-hidden size={19} />
        New York City · On-site &amp; remote
      </p>
      <p>
        <Languages aria-hidden size={19} />
        English &amp; Español
      </p>
    </aside>
  );
}
