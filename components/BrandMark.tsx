export function BrandMark({
  size = 20,
  className,
  decorative = true,
}: {
  size?: number;
  className?: string;
  decorative?: boolean;
}) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 32 32"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden={decorative ? true : undefined}
      role={decorative ? undefined : "img"}
      aria-label={decorative ? undefined : "Marco Serrano"}
    >
      <rect width="32" height="32" rx="8" fill="#c8f531" />
      <path
        d="M6 25V7h4.6L16 15.8 21.4 7H26v18h-4.4V14.4l-4.1 6.8h-3l-4.1-6.8V25H6Z"
        fill="#0a0a0a"
      />
    </svg>
  );
}
