import React from 'react';
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, fireEvent, cleanup } from '@testing-library/react';
import { Header } from '../../../app/components/layout/Header';
import { HOME_ROUTE_ID, PRODUCT_ROUTE_ID } from '../../../app/lib/routeIds';

const state = vi.hoisted(() => ({
  routeId: '/{-$locale}/',
  isLoggedIn: false,
  navHasContent: true,
  cartCount: 2,
  store: {
    name: 'Layan Boutique',
    url: 'https://layan.test',
    logo: 'https://cdn.example.com/logo.png',
    scope: null as { name: string; display_as?: string } | null,
  },
  themeSettings: {} as Record<string, unknown>,
}));

vi.mock('@tanstack/react-router', () => ({
  useRouterState: ({ select }: { select: (s: { matches: { routeId: string }[] }) => unknown }) =>
    select({ matches: [{ routeId: state.routeId }] }),
}));

vi.mock('@salla.sa/twilight-theme-engine/providers', () => ({
  useTwilight: () => ({
    store: state.store,
    theme: { settings: state.themeSettings },
  }),
}));

vi.mock('@salla.sa/twilight-theme-engine/i18n', () => ({
  useTranslation: () => ({ t: (_k: string, fb?: string) => fb ?? _k }),
}));

vi.mock('@salla.sa/twilight-theme-engine/hooks', () => ({
  HookSlot: ({ name }: { name: string }) => <div data-testid={`hook-${name}`} />,
}));

vi.mock('@salla.sa/twilight-theme-engine/common', () => ({
  Link: ({
    to,
    children,
    onClick,
    ...rest
  }: {
    to: string;
    children?: React.ReactNode;
    onClick?: React.MouseEventHandler<HTMLAnchorElement>;
  }) => (
    <a href={to} onClick={onClick} {...rest}>
      {children}
    </a>
  ),
}));

vi.mock('@salla.sa/twilight-theme-engine/hooks/useUser', () => ({
  useUser: () => ({ isLoggedIn: state.isLoggedIn }),
}));

vi.mock('@salla.sa/twilight-components-react/search', () => ({
  SallaSearch: () => <div data-testid="salla-search" />,
}));
vi.mock('@salla.sa/twilight-components-react/user-menu', () => ({
  SallaUserMenu: ({ className }: { className?: string }) => (
    <div data-testid="salla-user-menu" className={className} />
  ),
}));
vi.mock('@salla.sa/twilight-components-react/cart-summary', () => ({
  SallaCartSummary: ({
    className,
    children,
  }: {
    className?: string;
    children?: React.ReactNode;
  }) => (
    <div data-testid="salla-cart-summary" className={className}>
      {children}
    </div>
  ),
}));

vi.mock('../../../app/components/common/StoreLogo', () => ({
  StoreLogo: () => <img data-testid="store-logo-img" src="https://cdn.example.com/logo.png" alt="" />,
}));
vi.mock('../../../app/components/layout/HeaderMainMenu', () => ({
  HeaderMainMenu: () => <ul data-testid="header-main-menu" />,
}));
vi.mock('../../../app/components/layout/HeaderNav', () => ({
  HeaderNav: ({ open }: { open: boolean }) => (
    <div data-testid="header-nav-drawer" data-open={String(open)} />
  ),
}));
vi.mock('../../../app/components/layout/PageAdvertisements', () => ({
  PageAdvertisements: () => null,
}));
vi.mock('../../../app/hooks/useNavHasContent', () => ({
  useNavHasContent: () => state.navHasContent,
}));
vi.mock('../../../app/hooks/useCartCount', () => ({
  useCartCount: () => state.cartCount,
}));

beforeEach(() => {
  state.routeId = HOME_ROUTE_ID;
  state.isLoggedIn = false;
  state.navHasContent = true;
  state.cartCount = 2;
  state.store.scope = null;
  state.themeSettings = {};
  delete (window as unknown as { salla?: unknown }).salla;
  cleanup();
});

afterEach(() => {
  cleanup();
});

describe('Layan Header', () => {
  it('renders transparent overlay mode on homepage, hook slots, search modal, user menu, and cart', () => {
    const { container, getByTestId } = render(<Header />);
    const header = container.querySelector('header.layan-site-header')!;

    expect(header.classList.contains('layan-site-header--transparent')).toBe(true);
    expect(getByTestId('hook-header:start')).toBeTruthy();
    expect(getByTestId('hook-header:end')).toBeTruthy();
    expect(getByTestId('salla-search')).toBeTruthy();
    expect(getByTestId('salla-user-menu')).toBeTruthy();
    expect(getByTestId('salla-cart-summary')).toBeTruthy();
  });

  it('uses solid header mode on inner routes and adds is-product-page on product route', () => {
    state.routeId = PRODUCT_ROUTE_ID;
    const { container } = render(<Header />);
    const header = container.querySelector('header.layan-site-header')!;

    expect(header.classList.contains('layan-site-header--solid')).toBe(true);
    expect(header.classList.contains('is-product-page')).toBe(true);
  });

  it('switches between centered logo and start (right in RTL) logo position', () => {
    state.themeSettings = { header_logo_position: 'center' };
    const { container, rerender } = render(<Header />);
    expect(container.querySelector('.layan-header-bar__inner--center')).toBeTruthy();

    state.themeSettings = { header_logo_position: [{ value: 'start' }] };
    rerender(<Header />);
    expect(container.querySelector('.layan-header-bar__inner--start')).toBeTruthy();
  });

  it('renders editorial typography logo by default and image logo when header_logo_style is image', () => {
    state.themeSettings = {
      header_logo_style: 'typography',
      header_logo_text: 'LAYAN',
      header_logo_tagline: 'HAUTE COUTURE',
    };
    const { getByText, queryByTestId, rerender } = render(<Header />);
    expect(getByText('LAYAN').tagName).toBe('H1');
    expect(getByText('HAUTE COUTURE')).toBeTruthy();
    expect(queryByTestId('store-logo-img')).toBeNull();

    state.themeSettings = { header_logo_style: 'image' };
    rerender(<Header />);
    expect(queryByTestId('store-logo-img')).toBeTruthy();
  });

  it('uses <h1> for brand only on homepage and <span> on inner routes', () => {
    state.routeId = '/{-$locale}/brands';
    state.themeSettings = { header_logo_text: 'LAYAN' };
    const { getByText } = render(<Header />);
    expect(getByText('LAYAN').tagName).toBe('SPAN');
  });

  it('renders announcement ticker when enabled with text and supports optional link', () => {
    state.themeSettings = {
      announcement_bar_enabled: true,
      announcement_bar_text: 'ROYAL SHIPPING',
      announcement_bar_url: '/offers',
    };
    const { getByText, rerender, queryByText } = render(<Header />);
    expect(getByText('ROYAL SHIPPING').closest('a')?.getAttribute('href')).toBe('/offers');

    state.themeSettings = { announcement_bar_enabled: false, announcement_bar_text: 'ROYAL SHIPPING' };
    rerender(<Header />);
    expect(queryByText('ROYAL SHIPPING')).toBeNull();
  });

  it('dispatches search::open when clicking search button', () => {
    const dispatch = vi.fn();
    (window as unknown as { salla: unknown }).salla = { event: { dispatch } };

    const { getByLabelText } = render(<Header />);
    fireEvent.click(getByLabelText('Search'));
    expect(dispatch).toHaveBeenCalledWith('search::open');
  });

  it('opens login modal for guests clicking wishlist, and navigates directly for logged-in users', () => {
    const dispatch = vi.fn();
    (window as unknown as { salla: unknown }).salla = { event: { dispatch } };

    const { getByLabelText, rerender } = render(<Header />);
    fireEvent.click(getByLabelText('Wishlist'));
    expect(dispatch).toHaveBeenCalledWith('login::open');

    dispatch.mockClear();
    state.isLoggedIn = true;
    rerender(<Header />);
    fireEvent.click(getByLabelText('Wishlist'));
    expect(dispatch).not.toHaveBeenCalled();
  });

  it('hides wishlist icon when header_show_wishlist is false and hides menu burger when nav is empty', () => {
    state.themeSettings = { header_show_wishlist: false };
    state.navHasContent = false;
    const { queryByLabelText, queryByRole } = render(<Header />);

    expect(queryByLabelText('Wishlist')).toBeNull();
    expect(queryByRole('button', { name: 'Menu' })).toBeNull();
  });

  it('opens the mobile navigation drawer when clicking menu button', () => {
    const { getByRole, getByTestId } = render(<Header />);
    expect(getByTestId('header-nav-drawer').getAttribute('data-open')).toBe('false');

    fireEvent.click(getByRole('button', { name: 'Menu' }));
    expect(getByTestId('header-nav-drawer').getAttribute('data-open')).toBe('true');
  });

  it('marks cart summary empty when cartCount is 0 and adds is-scrolled on window scroll', () => {
    state.cartCount = 0;
    const { container, getByTestId } = render(<Header />);
    expect(getByTestId('salla-cart-summary').className).toContain('header-action--cart-empty');

    Object.defineProperty(window, 'scrollY', { value: 60, configurable: true });
    fireEvent.scroll(window);
    expect(container.querySelector('.layan-header-bar.is-scrolled')).toBeTruthy();
  });
});
