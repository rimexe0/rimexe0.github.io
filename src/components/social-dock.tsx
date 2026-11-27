import { generateColor } from "@/components/helpers/helping";

const socials = [
  { label: "x", href: "https://x.com/rime_cyou", icon: "bi-twitter-x" },
  { label: "mail", href: "mailto:mail@rime.cyou", icon: "bi-envelope-fill" },
  {
    label: "linkedin",
    href: "https://www.linkedin.com/in/rimexe/",
    icon: "bi-linkedin",
  },
  { label: "github", href: "https://github.com/rimexe0", icon: "bi-github" },
];

// Fixed to the bottom of every page. Each icon lifts on hover and shows its
// name above it.
export default function SocialDock() {
  return (
    <nav
      aria-label="socials"
      className="social-dock fixed bottom-4 left-1/2 z-20 flex gap-1 p-1 border-2 border-dashed border-ink backdrop-blur"
      style={{
        background: generateColor("dock"),
        boxShadow: "6px 6px 0px 0px rgba(0,0,0,0.75)",
      }}
    >
      {socials.map((social) => {
        const external = social.href.startsWith("http");
        return (
          <a
            key={social.label}
            href={social.href}
            aria-label={social.label}
            {...(external
              ? { target: "_blank", rel: "me noopener noreferrer" }
              : {})}
            className="group relative flex size-10 items-center justify-center text-xl text-ink transition-[translate,background-color,color] duration-200 ease-[var(--ease-out)] hover:-translate-y-1.5 hover:bg-black hover:text-white focus-visible:-translate-y-1.5 focus-visible:bg-black focus-visible:text-white focus-visible:outline-none motion-reduce:hover:translate-y-0 motion-reduce:focus-visible:translate-y-0"
          >
            <i className={`bi ${social.icon}`} aria-hidden="true" />
            <span className="pointer-events-none absolute bottom-full mb-2 whitespace-nowrap bg-black px-1.5 py-0.5 text-xs text-white opacity-0 translate-y-1 transition-[opacity,translate] duration-200 ease-[var(--ease-out)] group-hover:opacity-100 group-hover:translate-y-0 group-focus-visible:opacity-100 group-focus-visible:translate-y-0">
              {social.label}
            </span>
          </a>
        );
      })}
    </nav>
  );
}
