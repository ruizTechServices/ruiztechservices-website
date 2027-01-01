"use client";

import { Suspense, useState, useRef } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowUpRight, ChevronDown, Menu } from "lucide-react";
import { services } from "@/lib/content/services";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { Brand } from "@/components/main/Brand";
import { AccountMenu } from "@/components/main/AccountMenu";

const links = [
  { href: "/projects", label: "Work" },
  { href: "/about_us", label: "About" },
  { href: "/contact", label: "Contact" },
];

export function Navbar() {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();
  const homeLinkRef = useRef<HTMLAnchorElement>(null);
  const activeService =
    pathname === "/services" || services.some((s) => s.href === pathname);
  const close = () => setOpen(false);
  return (
    <header className="site-header">
      <div className="site-nav wrap">
        <Link href="/" ref={homeLinkRef} aria-label="ruizTechServices home">
          <Brand />
        </Link>
        <nav className="desktop-nav" aria-label="Main navigation">
          <DropdownMenu modal={false}>
            <DropdownMenuTrigger
              className="menu-trigger"
              data-active={activeService}
            >
              Services <ChevronDown size={15} aria-hidden="true" />
            </DropdownMenuTrigger>
            <DropdownMenuContent
              align="start"
              sideOffset={15}
              className="w-64 p-2"
            >
              {services.map(({ id, href, title, icon: Icon }) => (
                <DropdownMenuItem asChild key={id}>
                  <Link
                    className="py-3"
                    href={href}
                    aria-current={pathname === href ? "page" : undefined}
                  >
                    <Icon aria-hidden="true" /> {title}
                  </Link>
                </DropdownMenuItem>
              ))}
              <DropdownMenuItem asChild>
                <Link className="border-t py-3 font-semibold" href="/services">
                  All services &amp; pricing <ArrowUpRight />
                </Link>
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
          {links.map(({ href, label }) => (
            <Link
              key={href}
              href={href}
              aria-current={pathname === href ? "page" : undefined}
            >
              {label}
            </Link>
          ))}
        </nav>
        <div className="nav-actions">
          <Suspense
            fallback={
              <span className="account-placeholder" aria-hidden="true" />
            }
          >
            <AccountMenu fallbackFocusRef={homeLinkRef} />
          </Suspense>
          <Link className="cta cta-small" href="/contact">
            Get help{" "}
            <ArrowUpRight size={17} strokeWidth={2.3} aria-hidden="true" />
          </Link>
          <Sheet open={open} onOpenChange={setOpen}>
            <SheetTrigger
              className="mobile-trigger"
              aria-label="Open navigation"
            >
              <Menu />
            </SheetTrigger>
            <SheetContent side="right" className="overflow-y-auto px-6 py-8">
              <SheetHeader className="p-0">
                <SheetTitle>
                  <Brand />
                </SheetTitle>
              </SheetHeader>
              <nav aria-label="Mobile navigation" className="mobile-nav">
                <Link href="/services" onClick={close}>
                  Services &amp; pricing
                </Link>
                {services.map(({ id, href, title, icon: Icon }) => (
                  <Link
                    key={id}
                    href={href}
                    className="sub-link"
                    onClick={close}
                  >
                    <Icon size={18} aria-hidden="true" /> {title}
                  </Link>
                ))}
                {links.map(({ href, label }) => (
                  <Link key={href} href={href} onClick={close}>
                    {label}
                  </Link>
                ))}
                <Suspense fallback={null}>
                  <AccountMenu mobile onNavigate={close} />
                </Suspense>
              </nav>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </header>
  );
}
