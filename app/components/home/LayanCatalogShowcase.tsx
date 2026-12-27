import { useMemo, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { product, type ProductsListSource } from '@salla.sa/twilight-theme-engine/api/product';
import { Link } from '@salla.sa/twilight-theme-engine/common';
import { useTranslation } from '@salla.sa/twilight-theme-engine/i18n';
import { ProductCard } from '../product/ProductCard';

type PickerValue =
  | string
  | number
  | { id?: unknown; value?: unknown; key?: unknown; url?: string }
  | null
  | undefined;

export interface CatalogShowcaseTab {
  label?: string;
  source_type?: PickerValue | PickerValue[];
  category?: PickerValue | PickerValue[] | { source_value?: PickerValue[] };
  products?: PickerValue | PickerValue[] | { source_value?: PickerValue[] };
  view_all_url?: string;
}

export interface LayanCatalogShowcaseData {
  section_visible?: boolean;
  eyebrow?: string;
  title?: string;
  subtitle?: string;
  products_count?: number | string;
  show_view_all?: boolean;
  tabs?: CatalogShowcaseTab[];
}

function pickString(raw: PickerValue | PickerValue[], fallback: string): string {
  const first = Array.isArray(raw) ? raw[0] : raw;
  if (typeof first === 'string' && first.trim()) return first.trim();
  if (first && typeof first === 'object') {
    const v = first.value ?? first.key ?? first.id;
    if (typeof v === 'string' && v.trim()) return v.trim();
  }
  return fallback;
}

function extractIds(
  raw: PickerValue | PickerValue[] | { source_value?: PickerValue[] } | undefined
): number[] {
  if (raw == null) return [];
  if (typeof raw === 'object' && !Array.isArray(raw) && 'source_value' in raw) {
    return extractIds(raw.source_value);
  }
  const arr = Array.isArray(raw) ? raw : [raw];
  const ids: number[] = [];
  for (const item of arr) {
    if (typeof item === 'number' && Number.isFinite(item)) {
      ids.push(item);
    } else if (typeof item === 'string' && /^\d+$/.test(item.trim())) {
      ids.push(Number(item.trim()));
    } else if (item && typeof item === 'object') {
      const obj = item as { id?: unknown; value?: unknown; key?: unknown };
      const candidate = obj.id ?? obj.value ?? obj.key;
      if (typeof candidate === 'number' && Number.isFinite(candidate)) {
        ids.push(candidate);
      } else if (typeof candidate === 'string' && /^\d+$/.test(candidate.trim())) {
        ids.push(Number(candidate.trim()));
      }
    }
  }
  return ids;
}

const SOURCE_MAP: Record<string, ProductsListSource> = {
  category: 'categories',
  latest: 'latest',
  sales: 'sales',
  'top-rated': 'top-rated',
  selected: 'selected',
};

export function LayanCatalogShowcase({ data }: { data: LayanCatalogShowcaseData }) {
  const { t } = useTranslation();
  const [activeTabIdx, setActiveTabIdx] = useState(0);

  const tabs = useMemo(() => {
    const rawTabs = Array.isArray(data?.tabs) ? data.tabs : [];
    return rawTabs.map((tab, idx) => {
      const sourceType = pickString(tab.source_type, 'latest');
      const source: ProductsListSource = SOURCE_MAP[sourceType] ?? 'latest';
      const sourceValue =
        source === 'categories'
          ? extractIds(tab.category)
          : source === 'selected'
            ? extractIds(tab.products)
            : [];
      const fallbackUrl =
        source === 'categories' && sourceValue[0]
          ? `/category/${sourceValue[0]}`
          : '/products';
      return {
        key: `tab-${idx}-${source}`,
        label: tab.label || `${t('layan.showcase.tab_fallback', 'Collection')} ${idx + 1}`,
        source,
        sourceValue,
        viewAllUrl: tab.view_all_url || fallbackUrl,
      };
    });
  }, [data?.tabs, t]);

  const safeIdx = activeTabIdx < tabs.length ? activeTabIdx : 0;
  const activeTab = tabs[safeIdx];
  const perPage = Math.max(2, Math.min(16, Number(data?.products_count) || 8));

  const query = useQuery({
    ...product.queries.list({
      source: activeTab?.source ?? 'latest',
      sourceValue: activeTab?.sourceValue.length ? activeTab.sourceValue : undefined,
      perPage,
    }),
    enabled: data?.section_visible !== false && Boolean(activeTab),
  });

  if (data?.section_visible === false || tabs.length === 0) return null;

  const items = query.data?.items ?? [];
  const showViewAll = data?.show_view_all !== false;

  return (
    <section
      className="s-block layan-showcase container"
      aria-label={data.title || t('layan.showcase.title', 'Curated Collections')}
    >
      <div className="layan-showcase__header">
        <div className="layan-showcase__heading">
          {data.eyebrow && <span className="layan-showcase__eyebrow">{data.eyebrow}</span>}
          <h2 className="layan-showcase__title">
            {data.title || t('layan.showcase.title', 'Curated Collections')}
          </h2>
          {data.subtitle && <p className="layan-showcase__subtitle">{data.subtitle}</p>}
        </div>

        <div className="layan-showcase__tabs" role="tablist">
          {tabs.map((tab, idx) => {
            const isActive = idx === safeIdx;
            return (
              <button
                key={tab.key}
                type="button"
                role="tab"
                aria-selected={isActive}
                className={`layan-showcase__tab${isActive ? ' is-active' : ''}`}
                onClick={() => setActiveTabIdx(idx)}
              >
                {tab.label}
              </button>
            );
          })}
        </div>
      </div>

      {query.isLoading ? (
        <div className="layan-showcase__grid" aria-busy="true">
          {Array.from({ length: Math.min(perPage, 4) }).map((_, i) => (
            <div key={i} className="layan-showcase__skeleton" />
          ))}
        </div>
      ) : items.length === 0 ? (
        <div className="layan-showcase__empty">
          <p>{t('layan.showcase.empty', 'No products available in this collection yet.')}</p>
        </div>
      ) : (
        <div className="layan-showcase__grid" role="tabpanel">
          {items.slice(0, perPage).map((item) => (
            <ProductCard key={item.id} product={item} />
          ))}
        </div>
      )}

      {showViewAll && activeTab && (
        <div className="layan-showcase__footer">
          <Link to={activeTab.viewAllUrl} className="layan-btn-secondary layan-showcase__view-all">
            {t('layan.showcase.view_all', 'View All')}
          </Link>
        </div>
      )}
    </section>
  );
}
