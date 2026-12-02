import { ArrowLink } from "./LinkButtons";

export function SectionHead({
  small,
  title,
  href,
  label,
}: {
  small: string;
  title: string;
  href?: string;
  label?: string;
}) {
  return (
    <div className="section-heading reveal">
      <div>
        <p className="eyebrow">{small}</p>
        <h2 dangerouslySetInnerHTML={{ __html: title }} />
      </div>
      {href && <ArrowLink href={href}>{label}</ArrowLink>}
    </div>
  );
}
