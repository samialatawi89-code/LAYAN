import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, waitFor } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import type { ReactNode } from 'react';

const { mockCartDetail, mockProductList, mockProductDetail } = vi.hoisted(() => ({
  mockCartDetail: vi.fn(),
  mockProductList: vi.fn(),
  mockProductDetail: vi.fn(),
}));

vi.mock('@tanstack/react-router', () => ({
  useRouterState: ({ select }: { select: (s: { location: { pathname: string } }) => unknown }) =>
    select({ location: { pathname: '/ar' } }),
}));

vi.mock('@salla.sa/twilight-theme-engine/common', () => ({
  Link: ({ to, children, ...rest }: { to: string; children?: ReactNode }) => (
    <a href={to} {...rest}>
      {children}
    </a>
  ),
  CurrencySymbol: ({ code }: { code?: string }) => <span>{code ?? 'SAR'}</span>,
}));

vi.mock('@salla.sa/twilight-theme-engine/providers', () => ({
  useTwilight: () => ({
    currency: { code: 'SAR', symbol: 'ر.س' },
    theme: {
      settings: {
        free_shipping_threshold: 500,
        layan_cart_drawer_enabled: true,
        layan_cart_drawer_auto_open: true,
        layan_quick_view_enabled: true,
      },
    },
  }),
}));

vi.mock('@salla.sa/twilight-theme-engine/i18n', () => ({
  useTranslation: () => ({
    t: (_key: string, fallback?: string) => fallback ?? _key,
    locale: 'ar',
    dir: 'rtl',
  }),
}));

vi.mock('@salla.sa/twilight-theme-engine/hooks/useWishlist', () => ({
  useWishlist: () => ({
    has: () => false,
    toggle: vi.fn(),
  }),
}));

vi.mock('@salla.sa/twilight-theme-engine/api/cart', () => ({
  cart: {
    queries: {
      currentId: () => ({
        queryKey: ['cart', 'currentId'],
        queryFn: async () => 'cart-1',
      }),
      detail: (id: string) => ({
        queryKey: ['cart', 'detail', id],
        queryFn: () => mockCartDetail(id),
      }),
    },
  },
}));

vi.mock('@salla.sa/twilight-theme-engine/api/product', () => ({
  product: {
    queries: {
      list: (params: unknown) => ({
        queryKey: ['products', 'list', params],
        queryFn: () => mockProductList(params),
      }),
      detail: (id: string) => ({
        queryKey: ['products', 'detail', id],
        queryFn: () => mockProductDetail(id),
      }),
    },
  },
}));

import { LayanCartDrawer } from '../../../app/components/cart/LayanCartDrawer';
import { LayanQuickView } from '../../../app/components/product/LayanQuickView';
import { LayanShopTheLook } from '../../../app/components/home/LayanShopTheLook';
import { LayanCatalogShowcase } from '../../../app/components/home/LayanCatalogShowcase';
import { LayanEditorialHero } from '../../../app/components/home/LayanEditorialHero';
import { openLayanCartDrawer, openLayanQuickView } from '../../../app/lib/layanEvents';

function wrap(ui: ReactNode) {
  const qc = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(<QueryClientProvider client={qc}>{ui}</QueryClientProvider>);
}

describe('Phase 2 Layan Commercial Components', () => {
  beforeEach(() => {
    mockCartDetail.mockResolvedValue({
      id: 'cart-1',
      count: 1,
      sub_total: 350,
      total: 350,
      items: [
        {
          id: 101,
          product_id: 501,
          product_name: 'Silk Evening Gown',
          quantity: 1,
          total: 350,
          url: '/p501',
        },
      ],
    });
    mockProductList.mockResolvedValue({
      items: [
        {
          id: 501,
          name: 'Silk Evening Gown',
          url: '/p501',
          price: 890,
          image: { url: 'https://cdn.salla.sa/gown.jpg' },
        },
        {
          id: 502,
          name: 'Velvet Cape Abaya',
          url: '/p502',
          price: 620,
          image: { url: 'https://cdn.salla.sa/abaya.jpg' },
        },
      ],
    });
    mockProductDetail.mockResolvedValue({
      id: 501,
      name: 'Silk Evening Gown',
      url: '/p501',
      price: 890,
      is_out_of_stock: false,
      quantity: 4,
      image: { url: 'https://cdn.salla.sa/gown.jpg' },
      options: [
        {
          id: 10,
          name: 'Size',
          required: true,
          details: [
            { id: 1001, name: 'S' },
            { id: 1002, name: 'M' },
          ],
        },
      ],
    });
  });

  afterEach(() => {
    cleanup();
    vi.clearAllMocks();
    delete (window as { salla?: unknown }).salla;
  });

  it('respects section_visible=false on Layan home blocks without losing config', () => {
    const { container } = wrap(
      <LayanEditorialHero data={{ section_visible: false, title: 'Hidden Hero' }} />
    );
    expect(container.innerHTML).toBe('');
  });

  it('opens LayanCartDrawer, displays real cart items, and updates quantity via salla.cart', async () => {
    const updateItem = vi.fn().mockResolvedValue({});
    const deleteItem = vi.fn().mockResolvedValue({});
    (window as { salla?: unknown }).salla = { cart: { updateItem, deleteItem } };

    const { findByTestId, findByText, getByLabelText } = wrap(<LayanCartDrawer />);
    openLayanCartDrawer();

    expect(await findByTestId('layan-cart-drawer')).toBeTruthy();
    expect(await findByText('Silk Evening Gown')).toBeTruthy();

    fireEvent.click(getByLabelText('Increase quantity'));
    await waitFor(() => {
      expect(updateItem).toHaveBeenCalledWith({ id: 101, quantity: 2 });
    });

    fireEvent.click(getByLabelText('Remove item'));
    await waitFor(() => {
      expect(deleteItem).toHaveBeenCalledWith(101);
    });
  });

  it('opens LayanQuickView, validates required options, and submits to salla.cart.addItem', async () => {
    const addItem = vi.fn().mockResolvedValue({});
    (window as { salla?: unknown }).salla = { cart: { addItem } };

    const { findByTestId, findByText, getByText } = wrap(<LayanQuickView />);
    openLayanQuickView({ productId: 501 });

    expect(await findByTestId('layan-quickview')).toBeTruthy();
    expect(await findByText('Size')).toBeTruthy();

    // Clicking Add to Bag before choosing required Size shows validation error
    fireEvent.click(getByText('Add to Bag'));
    expect(await findByText('Please select all required options first.')).toBeTruthy();
    expect(addItem).not.toHaveBeenCalled();

    // Select Size M then add
    fireEvent.click(getByText('M'));
    fireEvent.click(getByText('Add to Bag'));
    await waitFor(() => {
      expect(addItem).toHaveBeenCalledWith({ id: 501, quantity: 1, options: { '10': 1002 } });
    });
  });

  it('renders LayanShopTheLook hotspots and switches active product card on pin click', async () => {
    const { findByTestId, getByLabelText } = wrap(
      <LayanShopTheLook
        data={{
          section_visible: true,
          title: 'Evening Look',
          look_image: 'https://cdn.salla.sa/look.jpg',
          hotspots: [
            { product: 501, x: 40, y: 45, label: 'Gown' },
            { product: 502, x: 65, y: 30, label: 'Abaya' },
          ],
        }}
      />
    );

    const activeCard = await findByTestId('shop-look-active-card');
    expect(activeCard.textContent).toContain('Silk Evening Gown');

    fireEvent.click(getByLabelText('Abaya'));
    await waitFor(() => {
      expect(activeCard.textContent).toContain('Velvet Cape Abaya');
    });
  });

  it('renders LayanCatalogShowcase tabs and loads products from real Salla API', async () => {
    const { findAllByTestId, getByRole } = wrap(
      <LayanCatalogShowcase
        data={{
          section_visible: true,
          title: 'Curated Collections',
          products_count: 4,
          tabs: [
            { label: 'New Arrivals', source_type: 'latest' },
            { label: 'Best Sellers', source_type: 'sales' },
          ],
        }}
      />
    );

    const cards = await findAllByTestId('product-card');
    expect(cards.length).toBe(2);

    fireEvent.click(getByRole('tab', { name: 'Best Sellers' }));
    await waitFor(() => {
      expect(mockProductList).toHaveBeenCalledWith(
        expect.objectContaining({ source: 'sales', perPage: 4 })
      );
    });
  });
});
