import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { services } from "@/lib/content/services";

export function ServiceCards({
  withPricing = false,
}: {
  withPricing?: boolean;
}) {
  const Heading = withPricing ? "h2" : "h3";
  return (
    <div className="service-grid">
      {services.map((service) => (
        <Link href={service.href} className="service-card" key={service.id}>
          <div className="service-art">
            <Image
              src={`/illustrations/${service.id}.webp`}
              width={108}
              height={108}
              alt=""
            />
            <ArrowUpRight size={23} strokeWidth={1.8} aria-hidden="true" />
          </div>
          <Heading>{service.title}</Heading>
          <p>{service.summary}</p>
          {withPricing && (
            <span className="service-price">{service.price}</span>
          )}
        </Link>
      ))}
    </div>
  );
}
