/** The Job Outreach mark (three bars), the same as the landing page and favicon. */
export function Mark({ className = "size-5" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="currentColor" aria-hidden="true">
      <rect x="3" y="4" width="18" height="4" rx="1" />
      <rect x="3" y="10" width="18" height="4" rx="1" />
      <rect x="3" y="16" width="18" height="4" rx="1" />
    </svg>
  );
}

/** Shown in public footers so people know who made the tool before they add an app password. */
export const BUILT_BY = {
  name: "Akash",
  github: "https://github.com/webakash1806",
  linkedin: "https://www.linkedin.com/in/itsakash18/",
};

/** The home page's one action colour: blue gradient, light top edge, soft blue glow. */
export const BLUE =
  "bg-[linear-gradient(180deg,#5a86ff,#2d5cf0)] text-white border border-white/20 shadow-[inset_0_1px_0_rgb(255_255_255/0.3),0_8px_22px_-10px_rgb(45_92_240/0.85)]";
