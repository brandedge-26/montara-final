import Link from "next/link";
import type { ReactNode } from "react";
import { Icon } from "./Icons";

export function ButtonLink({
  href,
  secondary = false,
  className = "",
  children,
}: {
  href: string;
  secondary?: boolean;
  className?: string;
  children: ReactNode;
}) {
  return (
    <Link href={href} className={`button ${secondary ? "button-secondary" : ""} ${className}`}>
      <span>{children}</span>
      <Icon id="arrow" />
    </Link>
  );
}

export function ArrowLink({
  href,
  className = "",
  children,
}: {
  href: string;
  className?: string;
  children: ReactNode;
}) {
  return (
    <Link href={href} className={`text-link ${className}`}>
      <span>{children}</span>
      <Icon id="arrow" />
    </Link>
  );
}
