import { useCallback, useRef } from 'react';
import { ProductCardSkeleton, SallaProductsList } from '@salla.sa/twilight-components-react';
import { NoContent } from '@salla.sa/twilight-theme-engine/common';
import { useTranslation } from '@salla.sa/twilight-theme-engine/i18n';
import { parseNextPageToken, product } from '@salla.sa/twilight-theme-engine/api/product';
import type { Product } from '@salla.sa/twilight-theme-engine/types';
import { ProductCard } from '../product';

export interface LatestProductsProps {
  data: {
    title?: string;
    subtitle?: string;
    priority?: boolean;
    [key: string]: unknown;
  };
}

export function LatestProducts({ data }: LatestProductsProps) {
  const { t, locale } = useTranslation();
  const nextRef = useRef<string | null>(null);
  const isAr = locale === 'ar';

  const loader = useCallback(async () => {
    const result = await product.list({ source: 'latest', ...parseNextPageToken(nextRef.current) });
    nextRef.current = result.next;
    return result;
  }, []);

  const heading = data.title || (isAr ? 'مختارات ليان الحصرية' : 'SELECTED PIECES');
  const subtitle =
    data.subtitle ||
    (isAr
      ? 'مختارات حصرية من أرقى ابتكارات الموسم المتوفرة بكميات محدودة جداً'
      : 'Exclusive seasonal creations crafted in limited quantities');

  return (
    <div className="layan-catalog-section">
      <div className="layan-catalog-header">
        <div className="layan-catalog-header__titles">
          <span className="layan-catalog-header__eyebrow">HAUTE COUTURE</span>
          <h2 className="layan-catalog-header__title">{heading}</h2>
          <p className="layan-catalog-header__sub">{subtitle}</p>
        </div>
      </div>

      <SallaProductsList<Product>
        loader={loader}
        mode="infinite"
        itemsClassName="layan-editorial-grid"
        skeleton={<ProductCardSkeleton />}
        skeletonType="item"
        skeletonCount={4}
        empty={
          <NoContent
            icon="sicon-shopping-bag"
            message={t('pages.categories.no_products', 'No products found in this category')}
          />
        }
        t={(key, fallback) => t(key, fallback || key)}
      >
        {(products) =>
          products.map((item, index) => (
            <ProductCard
              key={item.id}
              product={item}
              layout="vertical"
              imagePriority={!!data.priority && index < 2}
            />
          ))
        }
      </SallaProductsList>
    </div>
  );
}
