interface InstitutionalUtilityMarqueeProps {
  address: string;
  website: string;
  websiteLabel: string;
}

export function InstitutionalUtilityMarquee({
  address,
  website,
  websiteLabel,
}: InstitutionalUtilityMarqueeProps) {
  const content = (
    <>
      <span>{address}</span>
      <span aria-hidden="true">•</span>
      <a href={website} target="_blank" rel="noreferrer">
        {websiteLabel}
      </a>
      <span aria-hidden="true">•</span>
      <span>Est. 1919</span>
      <span aria-hidden="true">•</span>
      <span>Service to Humanity</span>
    </>
  );

  return (
    <div
      role="region"
      className="utility-marquee sm:hidden"
      aria-label={`${address} • ${websiteLabel} • Est. 1919 • Service to Humanity`}
    >
      <div className="utility-marquee__track">
        <div className="utility-marquee__group">{content}</div>
        <div className="utility-marquee__group" aria-hidden="true">
          {content}
        </div>
      </div>
    </div>
  );
}
