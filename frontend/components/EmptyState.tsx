import { ButtonLink } from "./LinkButtons";

export function EmptyState({
  heading,
  body,
  href = "/shop",
  label,
}: {
  heading: string;
  body: string;
  href?: string;
  label: string;
}) {
  return (
    <div className="empty-state">
      <span className="empty-orbit" />
      <h2>{heading}</h2>
      <p>{body}</p>
      <ButtonLink href={href}>{label}</ButtonLink>
    </div>
  );
}
