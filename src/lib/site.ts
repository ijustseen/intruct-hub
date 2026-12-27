export const siteConfig = {
  name: "Intruct",
  tagline: "A community directory of projects built together.",
  github: "https://github.com/intruct",
  linkedin: "https://www.linkedin.com/company/intruct/",
  email: "anordgame@gmail.com",
};

export const navLinks = [
  { label: "Projects", href: "#projects" },
  { label: "Contributors", href: "#contributors" },
  { label: "Philosophy", href: "#philosophy" },
  { label: "Technologies", href: "#technologies" },
  { label: "About", href: "#about" },
  { label: "Contact", href: "#contact" },
];

export type Project = {
  name: string;
  emoji: string;
  tagline: string;
  description: string;
  href: string;
  status: "live" | "soon";
  cta: string;
};

export const projects: Project[] = [
  {
    name: "StudiWohnkarte",
    emoji: "🏠",
    tagline: "Student housing platform for Austria.",
    description:
      "Helping students find apartments, understand the rental process, and relocate with confidence.",
    href: "https://studiwohnkarte.intruct.com",
    status: "live",
    cta: "Open",
  },
  {
    name: "Intruct AI",
    emoji: "🤖",
    tagline: "Turn documents into interactive lessons.",
    description:
      "Upload study materials and transform them into concise lessons, quizzes, and personalized learning experiences powered by AI.",
    href: "#",
    status: "soon",
    cta: "Coming Soon",
  },
];

export type Contributor = {
  handle: string;
  role: string;
  description: string;
  href: string;
  isCommunity?: boolean;
};

export const contributors: Contributor[] = [
  {
    handle: "ijustseen",
    role: "Maintainer",
    description: "Core maintainer building and coordinating Intruct projects.",
    href: "https://github.com/ijustseen",
  },
  {
    handle: "Gandalf-Rus",
    role: "Maintainer",
    description: "Core maintainer contributing to tools and community projects.",
    href: "https://github.com/Gandalf-Rus",
  },
  {
    handle: "And others",
    role: "Community",
    description:
      "Intruct is open to developers, ideas, and new projects on GitHub.",
    href: siteConfig.github,
    isCommunity: true,
  },
];

export const technologies = [
  "React",
  "React Native",
  "Next.js",
  "TypeScript",
  "Go",
  "PostgreSQL",
  "Supabase",
  "Docker",
  "AI",
  "Vercel",
];
