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
