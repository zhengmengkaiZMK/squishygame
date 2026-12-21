import type { LegalDoc } from './legal';
import { tr } from './language';

export function LegalBody({
  doc,
  otherHref,
  otherLabel,
}: {
  doc: LegalDoc;
  otherHref: string;
  otherLabel: string;
}) {
  return (
    <div className="panel info legal">
      <p className="legal-updated">{doc.updated}</p>
      {doc.sections.map((s) => (
        <section key={s.h}>
          <h2>{s.h}</h2>
          {s.p?.map((t, i) => (
            <p key={i}>{t}</p>
          ))}
          {s.li && (
            <ul>
              {s.li.map((t, i) => (
                <li key={i}>{t}</li>
              ))}
            </ul>
          )}
        </section>
      ))}
      <p className="legal-related">
        {tr('See also')}: <a href={otherHref}>{otherLabel}</a>
      </p>
    </div>
  );
}
