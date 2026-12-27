export interface BrandStatementItem {
  icon?: string;
  title?: string;
  description?: string;
}

export interface LayanBrandStatementsData {
  section_visible?: boolean;
  title?: string;
  items?: BrandStatementItem[];
}

export function LayanBrandStatements({ data }: { data: LayanBrandStatementsData }) {
  if (data?.section_visible === false) return null;
  const items = Array.isArray(data?.items) ? data.items : [];
  if (!items.length) return null;

  return (
    <section className="s-block layan-statements container">
      {data?.title && (
        <div className="s-block__title">
          <div className="right-side">
            <h2>{data.title}</h2>
          </div>
        </div>
      )}

      <div className="layan-statements__grid">
        {items.map((item, idx) => (
          <article key={`${item.title ?? 'item'}-${idx}`} className="layan-statement-card">
            <div className="layan-statement-card__top">
              <span className="layan-statement-card__num">
                {String(idx + 1).padStart(2, '0')}
              </span>
              {item.icon && <i className={`${item.icon} layan-statement-card__icon`} />}
            </div>
            {item.title && <h3 className="layan-statement-card__title">{item.title}</h3>}
            {item.description && (
              <p className="layan-statement-card__desc">{item.description}</p>
            )}
          </article>
        ))}
      </div>
    </section>
  );
}
