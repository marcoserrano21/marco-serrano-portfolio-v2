import type { socialLinks } from "@/content/conversation";

export type AppIconName = "chat" | "work" | "about" | "contact" | "resume" | "theme";
export type SocialIconName = (typeof socialLinks)[number]["id"];

export function AppIcon({ name, theme }: { name: AppIconName; theme?: "ios" | "dark" }) {
  if (name === "chat")
    return (
      <svg focusable="false" viewBox="0 0 32 32" aria-hidden="true">
        <path
          d="M7 6.5h18a3 3 0 0 1 3 3v10a3 3 0 0 1-3 3h-8.6L9.2 26.4A1 1 0 0 1 7.5 25.5V22.5A3 3 0 0 1 4.5 19.5v-10a3 3 0 0 1 2.5-3Z"
          fill="currentColor"
        />
        <circle cx="12" cy="14.5" r="1.5" fill="#09090b" />
        <circle cx="16" cy="14.5" r="1.5" fill="#09090b" />
        <circle cx="20" cy="14.5" r="1.5" fill="#09090b" />
      </svg>
    );
  if (name === "work")
    return (
      <svg focusable="false" viewBox="0 0 32 32" aria-hidden="true">
        <path
          d="M5.5 9.5A2.5 2.5 0 0 1 8 7h5.2a2 2 0 0 1 1.5.7l1.4 1.8H24a2.5 2.5 0 0 1 2.5 2.5v11.5A2.5 2.5 0 0 1 24 26H8a2.5 2.5 0 0 1-2.5-2.5v-14Z"
          fill="currentColor"
        />
        <rect x="5.5" y="13" width="21" height="2" fill="#09090b" opacity=".2" />
      </svg>
    );
  if (name === "about")
    return (
      <svg focusable="false" viewBox="0 0 32 32" aria-hidden="true">
        <rect x="7" y="4.5" width="18" height="23" rx="3.5" fill="currentColor" />
        <path d="M11.5 10.5h9M11.5 15h9M11.5 19.5h6" stroke="#09090b" strokeWidth="2.1" strokeLinecap="round" opacity=".82" />
      </svg>
    );
  if (name === "contact")
    return (
      <svg focusable="false" viewBox="0 0 32 32" aria-hidden="true">
        <rect x="3.5" y="7" width="25" height="18" rx="3.5" fill="currentColor" />
        <path
          d="m5.8 10.2 9.4 7c.5.4 1.1.4 1.6 0l9.4-7"
          fill="none"
          stroke="#09090b"
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeLinejoin="round"
          opacity=".85"
        />
      </svg>
    );
  if (name === "resume")
    return (
      <svg focusable="false" viewBox="0 0 32 32" aria-hidden="true">
        <path d="M8.5 4h9.5L25 11v16.5A2.5 2.5 0 0 1 22.5 30h-14A2.5 2.5 0 0 1 6 27.5V6.5A2.5 2.5 0 0 1 8.5 4Z" fill="currentColor" />
        <path d="M18 4.2V11h6.8" fill="none" stroke="#09090b" strokeWidth="1.8" opacity=".3" />
        <circle cx="12.5" cy="15.5" r="2.2" fill="#09090b" opacity=".85" />
        <path d="M10.5 21h9M10.5 24.5h6.5" stroke="#09090b" strokeWidth="2" strokeLinecap="round" opacity=".85" />
      </svg>
    );
  if (theme === "ios") {
    return (
      <svg focusable="false" viewBox="0 0 32 32" aria-hidden="true">
        <path
          d="M21.8 18.8A8.5 8.5 0 0 1 13.2 10.2a8.6 8.6 0 0 1 .9-3.9 9.5 9.5 0 1 0 11.6 11.6 8.6 8.6 0 0 1-3.9.9Z"
          fill="currentColor"
        />
      </svg>
    );
  }
  return (
    <svg focusable="false" viewBox="0 0 32 32" aria-hidden="true">
      <circle cx="16" cy="16" r="5" fill="currentColor" />
      <path
        d="M16 5.5v3.2M16 23.3v3.2M5.5 16h3.2M23.3 16h3.2M8.4 8.4l2.3 2.3M21.3 21.3l2.3 2.3M23.6 8.4l-2.3 2.3M10.7 21.3l-2.3 2.3"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.2"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function SocialIcon({ name, className }: { name: SocialIconName; className?: string }) {
  if (name === "x")
    return (
      <svg focusable="false" viewBox="0 0 24 24" aria-hidden="true" className={className}>
        <path
          d="M18.9 2H22l-6.8 7.8L23 22h-6.1l-4.8-6.3L6.6 22H3.5l7.1-8.2L3 2h6.3l4.3 5.7L18.9 2Zm-1.1 17.8h1.7L8.4 4.1H6.6l11.2 15.7Z"
          fill="currentColor"
        />
      </svg>
    );
  if (name === "instagram")
    return (
      <svg focusable="false" viewBox="0 0 24 24" aria-hidden="true" className={className}>
        <rect x="3.5" y="3.5" width="17" height="17" rx="5" fill="none" stroke="currentColor" strokeWidth="1.8" />
        <circle cx="12" cy="12" r="4" fill="none" stroke="currentColor" strokeWidth="1.8" />
        <circle cx="17.5" cy="6.8" r="1" fill="currentColor" />
      </svg>
    );
  if (name === "github")
    return (
      <svg focusable="false" viewBox="0 0 24 24" aria-hidden="true" className={className}>
        <path
          d="M12 2C6.5 2 2 6.6 2 12.2c0 4.5 2.9 8.3 6.8 9.7.5.1.7-.2.7-.5v-2c-2.8.6-3.4-1.2-3.4-1.2-.5-1.2-1.1-1.5-1.1-1.5-.9-.6.1-.6.1-.6 1 0 1.6 1.1 1.6 1.1.9 1.6 2.4 1.1 2.9.9.1-.7.4-1.1.7-1.4-2.2-.3-4.6-1.1-4.6-5a4 4 0 0 1 1-2.8c-.1-.3-.4-1.3.1-2.8 0 0 .9-.3 2.8 1.1a9.7 9.7 0 0 1 5.1 0c2-1.4 2.8-1.1 2.8-1.1.6 1.5.2 2.5.1 2.8a4 4 0 0 1 1.1 2.8c0 3.9-2.4 4.7-4.7 5 .4.3.7 1 .7 2v2.7c0 .3.2.6.7.5 4-1.4 6.8-5.2 6.8-9.7C22 6.6 17.5 2 12 2Z"
          fill="currentColor"
        />
      </svg>
    );
  if (name === "figma")
    return (
      <svg focusable="false" viewBox="0 0 24 24" aria-hidden="true" className={className}>
        <path d="M8.5 2a3.25 3.25 0 0 0 0 6.5h3.25V5.25A3.25 3.25 0 0 0 8.5 2Z" fill="#F24E1E" />
        <path d="M11.75 2H15a3.25 3.25 0 1 1 0 6.5h-3.25V2Z" fill="#FF7262" />
        <path d="M15 8.5a3.25 3.25 0 1 1 0 6.5 3.25 3.25 0 0 1 0-6.5Z" fill="#1ABCFE" />
        <path d="M8.5 8.5a3.25 3.25 0 0 0 0 6.5h3.25V8.5H8.5Z" fill="#A259FF" />
        <path d="M8.5 15a3.25 3.25 0 1 0 3.25 3.25V15H8.5Z" fill="#0ACF83" />
      </svg>
    );
  return (
    <svg focusable="false" viewBox="0 0 24 24" aria-hidden="true" className={className}>
      <path
        d="M20.5 3h-17A1.5 1.5 0 0 0 2 4.5v15A1.5 1.5 0 0 0 3.5 21h17a1.5 1.5 0 0 0 1.5-1.5v-15A1.5 1.5 0 0 0 20.5 3ZM8 18H5V9h3v9ZM6.5 7.8A1.75 1.75 0 1 1 6.5 4a1.75 1.75 0 0 1 0 3.8ZM19 18h-3v-4.4c0-2.6-3-2.4-3 0V18h-3V9h3v1.4c1.4-2.5 6-2.7 6 2.4V18Z"
        fill="currentColor"
      />
    </svg>
  );
}
