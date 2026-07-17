export const siteConfig = {
  name: "Intruct",
  tagline: "Building software that solves real problems.",
  github: "https://github.com/intruct",
  linkedin: "https://www.linkedin.com/company/intruct/",
  email: "anordgame@gmail.com",
};

export const navLinks = [
  { label: "Projects", href: "#projects" },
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
