import { Container } from "@/components/container";
import { Logo } from "@/components/logo";
import {
  GitHubIcon,
  LinkedInIcon,
  ArrowUpRightIcon,
} from "@/components/icons";
import { siteConfig } from "@/lib/site";

export function Footer() {
  return (
    <footer className="relative overflow-hidden border-t border-card-border bg-background">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 -top-px h-px bg-[linear-gradient(90deg,transparent,var(--accent),transparent)] opacity-50"
      />
      <Container className="flex flex-col gap-12 py-16">
        <div className="flex flex-col justify-between gap-10 sm:flex-row sm:items-start">
          <div className="max-w-sm">
            <Logo subtitle size={34} />
            <p className="mt-5 text-pretty text-sm leading-relaxed text-muted">
              {siteConfig.tagline}
            </p>
          </div>

          <nav className="flex flex-col gap-3.5">
            <FooterLink href="#projects">Projects</FooterLink>
            <FooterLink href="#contributors">Contributors</FooterLink>
            <FooterSocial
              href={siteConfig.linkedin}
              icon={<LinkedInIcon className="h-[18px] w-[18px]" />}
            >
              LinkedIn
            </FooterSocial>
            <FooterSocial
              href={siteConfig.github}
              icon={<GitHubIcon className="h-[18px] w-[18px]" />}
            >
              GitHub
            </FooterSocial>
            <FooterSocial
              href={`mailto:${siteConfig.email}`}
              icon={<MailGlyph />}
            >
              {siteConfig.email}
            </FooterSocial>
          </nav>
        </div>

        <div className="flex items-center justify-between border-t border-card-border pt-7">
          <p className="text-sm text-muted-2">© 2026 Intruct</p>
          <p className="text-sm text-muted-2">Built by the community.</p>
        </div>
      </Container>
    </footer>
  );
}

function FooterLink({
  href,
  children,
}: {
  href: string;
  children: React.ReactNode;
}) {
  return (
    <a
      href={href}
      className="w-fit text-sm font-medium text-muted transition-colors hover:text-foreground"
    >
      {children}
    </a>
  );
}

function FooterSocial({
  href,
  icon,
  children,
}: {
  href: string;
  icon: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <a
      href={href}
      target={href.startsWith("http") ? "_blank" : undefined}
      rel={href.startsWith("http") ? "noopener noreferrer" : undefined}
      className="group inline-flex w-fit items-center gap-2 text-sm font-medium text-muted transition-colors hover:text-foreground"
    >
      {icon}
      <span className="break-all">{children}</span>
      <ArrowUpRightIcon className="h-3.5 w-3.5 shrink-0 opacity-0 transition-all duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:opacity-100" />
    </a>
  );
}

function MailGlyph() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className="h-[18px] w-[18px]"
    >
      <rect x="3" y="5" width="18" height="14" rx="2" />
      <path d="m3 7 9 6 9-6" />
    </svg>
  );
}
