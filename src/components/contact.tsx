import { Section } from "@/components/ui/section";
import { SectionHeading } from "@/components/section-heading";
import { SpotlightCard } from "@/components/ui/spotlight-card";
import { Stagger, Reveal } from "@/components/motion/reveal";
import { Aurora } from "@/components/ui/aurora";
import {
  GitHubIcon,
  LinkedInIcon,
  MailIcon,
  ArrowUpRightIcon,
} from "@/components/icons";
import { siteConfig } from "@/lib/site";

type Contact = {
  label: string;
  value: string;
  href: string;
  external: boolean;
  icon: React.ComponentType<{ className?: string }>;
};

const contacts: Contact[] = [
  {
    label: "LinkedIn",
    value: "intruct",
    href: siteConfig.linkedin,
    external: true,
    icon: LinkedInIcon,
  },
  {
    label: "GitHub",
    value: "intruct",
    href: siteConfig.github,
    external: true,
    icon: GitHubIcon,
  },
  {
    label: "Email",
    value: siteConfig.email,
    href: `mailto:${siteConfig.email}`,
    external: false,
    icon: MailIcon,
  },
];

export function Contact() {
  return (
    <Section id="contact" bg="base">
      <Aurora variant="duo" />

      <div className="relative z-10 flex flex-col gap-14">
        <SectionHeading eyebrow="Contact" title="Get in touch" />

        <Reveal>
          <p className="max-w-xl text-pretty text-lg leading-relaxed text-muted">
            Have a question, an idea, or want to contribute a project to the
            community? Reach out — we&apos;re always glad to connect.
          </p>
        </Reveal>

        <Stagger className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {contacts.map((contact) => {
            const Icon = contact.icon;
            return (
              <SpotlightCard key={contact.label}>
                <a
                  href={contact.href}
                  target={contact.external ? "_blank" : undefined}
                  rel={contact.external ? "noopener noreferrer" : undefined}
                  className="flex h-full flex-col"
                >
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex h-14 w-14 items-center justify-center rounded-2xl border border-card-border bg-card-2 text-foreground shadow-sm">
                      <Icon className="h-6 w-6" />
                    </div>
                    <ArrowUpRightIcon className="h-5 w-5 text-muted-2 transition-all duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-foreground" />
                  </div>

                  <div className="mt-auto pt-9">
                    <div className="text-sm text-muted">{contact.label}</div>
                    <div className="mt-1 text-lg font-semibold tracking-tight text-foreground">
                      {contact.value}
                    </div>
                  </div>
                </a>
              </SpotlightCard>
            );
          })}
        </Stagger>
      </div>
    </Section>
  );
}
