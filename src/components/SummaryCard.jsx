export default function SummaryCard({
  title,
  value,
  icon,
  variant = 'neutral',
  hint,
}) {
  return (
    <article className={`summary-card summary-card--${variant}`}>
      <div className="summary-card__top">
        <span className="summary-card__label">{title}</span>
        <span className="summary-card__icon" aria-hidden="true">
          {icon}
        </span>
      </div>
      <div className="summary-card__value">{value}</div>
      {hint && <p className="summary-card__hint">{hint}</p>}
    </article>
  );
}
