import { useEffect, useState } from 'react';
import { useRouterState } from '@tanstack/react-router';
import { SallaSearch } from '@salla.sa/twilight-components-react/search';
import { SallaUserMenu } from '@salla.sa/twilight-components-react/user-menu';
import { SallaCartSummary } from '@salla.sa/twilight-components-react/cart-summary';
import { useTwilight } from '@salla.sa/twilight-theme-engine/providers';
import { useTranslation } from '@salla.sa/twilight-theme-engine/i18n';
import { HookSlot } from '@salla.sa/twilight-theme-engine/hooks';
import { Link } from '@salla.sa/twilight-theme-engine/common';
import { useUser } from '@salla.sa/twilight-theme-engine/hooks/useUser';
import { StoreLogo } from '../common/StoreLogo';
import { HeartIcon, MapPinIcon, SearchIcon, ShoppingBagIcon } from '../icons';
import { useNavHasContent } from '../../hooks/useNavHasContent';
import { useCartCount } from '../../hooks/useCartCount';
import { HOME_ROUTE_ID, PRODUCT_ROUTE_ID } from '../../lib/routeIds';
import { canSwitchScope } from '../../lib/storeSwitchers';
import { HeaderMainMenu } from './HeaderMainMenu';
import { HeaderNav } from './HeaderNav';
import { PageAdvertisements } from './PageAdvertisements';

const openSearch = () => window.salla?.event?.dispatch('search::open');
const openScopes = () => window.salla?.event?.dispatch('scopes::open');

interface LayanHeaderSettings {
  announcement_bar_enabled?: boolean;
  announcement_bar_text?: string;
  announcement_bar_url?: string;
  header_logo_position?: string | Array<{ value?: string }>;
  header_logo_style?: string | Array<{ value?: string }>;
  header_logo_text?: string;
  header_logo_tagline?: string;
  header_transparent_hero?: boolean;
  header_is_sticky?: boolean;
  header_show_wishlist?: boolean;
}

function pickSetting(raw: string | Array<{ value?: string }> | undefined, fallback: string): string {
  const first = Array.isArray(raw) ? raw[0] : raw;
  if (typeof first === 'string' && first) return first;
  if (first && typeof first === 'object' && first.value) return first.value;
  return fallback;
}

interface HeaderProps {
  navOpen?: boolean;
  onNavOpenChange?: (open: boolean) => void;
}

export function Header({ navOpen: navOpenProp, onNavOpenChange }: HeaderProps = {}) {
  const { store, theme } = useTwilight();
  const { t } = useTranslation();
  const { isLoggedIn } = useUser();
  const navHasContent = useNavHasContent();
  const cartCount = useCartCount();

  const [navOpenState, setNavOpenState] = useState(false);
  const navOpen = navOpenProp ?? navOpenState;
  const setNavOpen = (open: boolean) => {
    if (navOpenProp === undefined) setNavOpenState(open);
    onNavOpenChange?.(open);
  };

  const isHomePage = useRouterState({
    select: (state) => state.matches.some((match) => match.routeId === HOME_ROUTE_ID),
  });
  const isProductPage = useRouterState({
    select: (state) => state.matches.some((match) => match.routeId === PRODUCT_ROUTE_ID),
  });

  const settings = theme?.settings as LayanHeaderSettings | undefined;
  const logoPosition = pickSetting(settings?.header_logo_position, 'center') === 'start' ? 'start' : 'center';
  const logoStyle = pickSetting(settings?.header_logo_style, 'typography');
  const logoText = settings?.header_logo_text || store?.name || 'LAYAN';
  const logoTagline = settings?.header_logo_tagline ?? 'HAUTE COUTURE';
  const showWishlist = settings?.header_show_wishlist !== false;
  const transparentOverHero = settings?.header_transparent_hero !== false && isHomePage;
  const showAnnouncement =
    settings?.announcement_bar_enabled !== false && Boolean(settings?.announcement_bar_text);

  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const BrandTag = isHomePage ? 'h1' : 'span';
  const searchLabel = t('blocks.header.search', 'Search');
  const wishlistLabel = t('blocks.header.wishlist', 'Wishlist');

  const brandNode = (
    <Link to="/" className="layan-header__brand">
      {logoStyle === 'typography' ? (
        <span className="layan-brand-typo">
          <BrandTag className="layan-brand-typo__title">{logoText}</BrandTag>
          {logoTagline && <span className="layan-brand-typo__tagline">{logoTagline}</span>}
        </span>
      ) : (
        <>
          <StoreLogo alt="" priority width={480} height={144} />
          <BrandTag className="sr-only">{store?.name || 'LAYAN'}</BrandTag>
        </>
      )}
    </Link>
  );

  const mobileBurger = navHasContent ? (
    <button
      type="button"
      className="layan-header__icon-btn lg:hidden"
      aria-label={t('blocks.header.main_menu', 'Menu')}
      aria-expanded={navOpen}
      onClick={() => setNavOpen(true)}
    >
      <span className="site-header__burger" aria-hidden="true">
        <span />
        <span />
        <span />
      </span>
    </button>
  ) : null;

  const desktopMenu = (
    <nav
      className="layan-header__nav site-header__mainmenu hidden lg:flex"
      aria-label={t('blocks.header.main_menu', 'Menu')}
    >
      <HeaderMainMenu />
    </nav>
  );

  const actionsNode = (
    <div className="layan-header__actions">
      <button
        type="button"
        className="layan-header__icon-btn"
        aria-label={searchLabel}
        title={searchLabel}
        onClick={openSearch}
      >
        <SearchIcon aria-hidden="true" />
      </button>

      {showWishlist && (
        <Link
          to="/account/wishlist"
          className="layan-header__icon-btn"
          aria-label={wishlistLabel}
          title={wishlistLabel}
          onClick={(event) => {
            if (isLoggedIn) return;
            const events = window.salla?.event;
            if (!events?.dispatch) return;
            event.preventDefault();
            events.dispatch('login::open');
          }}
        >
          <HeartIcon aria-hidden="true" />
        </Link>
      )}

      {store?.scope && canSwitchScope(store.scope) && (
        <button
          type="button"
          className="layan-header__icon-btn"
          aria-label={store.scope.name || t('blocks.header.branches', 'Branches')}
          onClick={openScopes}
        >
          <MapPinIcon aria-hidden="true" />
        </button>
      )}

      <SallaUserMenu
        avatarOnly
        showHeader
        relativeDropdown
        className="header-action layan-header__icon-btn"
      />

      <SallaCartSummary
        className={`header-action layan-header__icon-btn layan-header__cart${cartCount === 0 ? ' header-action--cart-empty is-empty' : ''}`}
      >
        <ShoppingBagIcon slot="icon" aria-hidden="true" />
      </SallaCartSummary>
    </div>
  );

  return (
    <header
      className={`layan-site-header${transparentOverHero ? ' layan-site-header--transparent' : ' layan-site-header--solid'}${scrolled ? ' is-scrolled' : ''}${showAnnouncement ? ' has-ticker' : ''}${isProductPage ? ' is-product-page' : ''}`}
      suppressHydrationWarning
    >
      <HookSlot name="header:start" />

      <div className="site-header__ad">
        <PageAdvertisements />
      </div>

      {/* Slim Black & Gold Announcement Ticker (exact demo.html) */}
      {showAnnouncement && (
        <div className="layan-announcement-bar">
          {settings?.announcement_bar_url ? (
            <a href={settings.announcement_bar_url}>{settings.announcement_bar_text}</a>
          ) : (
            <span>{settings?.announcement_bar_text}</span>
          )}
        </div>
      )}

      {/* Slim Single-Row Luxury Header Bar */}
      <div className={`layan-header-bar${scrolled ? ' is-scrolled' : ''}`}>
        <div className={`layan-header-bar__inner layan-header-bar__inner--${logoPosition}`}>
          {logoPosition === 'center' ? (
            <>
              <div className="layan-header-bar__start">
                {mobileBurger}
                {desktopMenu}
              </div>
              <div className="layan-header-bar__center">{brandNode}</div>
              <div className="layan-header-bar__end">{actionsNode}</div>
            </>
          ) : (
            <>
              <div className="layan-header-bar__start layan-header-bar__start--brand">
                {mobileBurger}
                {brandNode}
              </div>
              <div className="layan-header-bar__center">{desktopMenu}</div>
              <div className="layan-header-bar__end">{actionsNode}</div>
            </>
          )}
        </div>
      </div>

      <HeaderNav open={navOpen} onClose={() => setNavOpen(false)} />
      <SallaSearch suppressHydrationWarning />
      <HookSlot name="header:end" />
    </header>
  );
}
