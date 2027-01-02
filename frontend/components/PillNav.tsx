"use client";

import React, {
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { gsap } from "gsap";
import {
  ArrowRight,
  ChevronDown,
  LogOut,
  MapPin,
  User,
} from "lucide-react";

import {
  CUSTOMER_AUTH_EVENT,
  CUSTOMER_USER_KEY,
  removeCustomerSession,
  type CustomerProfile,
} from "@/lib/customer-auth";

export type PillNavItem = {
  label: string;
  href: string;
  ariaLabel?: string;
  children?: PillNavItem[];
};

export interface PillNavProps {
  items?: PillNavItem[];
  activeHref?: string;
  className?: string;
  ease?: string;
  baseColor?: string;
  pillColor?: string;
  hoveredPillTextColor?: string;
  pillTextColor?: string;
  onMobileMenuClick?: () => void;
  initialLoadAnimation?: boolean;
}

const GREEN = "#043927";
const GOLD = "#C9A45C";
const WHITE = "#FFFFFF";
const LOGO_SRC = "/images/logo.webp";

function subscribeCustomerAuth(callback: () => void) {
  window.addEventListener(CUSTOMER_AUTH_EVENT, callback);
  window.addEventListener("storage", callback);
  return () => {
    window.removeEventListener(CUSTOMER_AUTH_EVENT, callback);
    window.removeEventListener("storage", callback);
  };
}

function getCustomerRawSnapshot(): string | null {
  try {
    return window.localStorage.getItem(CUSTOMER_USER_KEY);
  } catch {
    return null;
  }
}

const PillNav: React.FC<PillNavProps> = ({
  items = [],
  activeHref,
  className = "",
  ease = "power2.out",
  baseColor = GREEN,
  pillColor = "transparent",
  hoveredPillTextColor = GOLD,
  pillTextColor = WHITE,
  onMobileMenuClick,
  initialLoadAnimation = true,
}) => {
  const pathname = usePathname() || activeHref || "/";

  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [openDropdown, setOpenDropdown] = useState<string | null>(null);
  const [accountMenuOpen, setAccountMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  const navRef = useRef<HTMLElement | null>(null);
  const logoRef = useRef<HTMLAnchorElement | null>(null);
  const logoImgRef = useRef<HTMLImageElement | null>(null);
  const navItemsRef = useRef<HTMLDivElement | null>(null);
  const logoTweenRef = useRef<gsap.core.Tween | null>(null);

  const customerRaw = useSyncExternalStore(
    subscribeCustomerAuth,
    getCustomerRawSnapshot,
    () => null
  );

  let customer: CustomerProfile | null = null;
  if (customerRaw) {
    try {
      customer = JSON.parse(customerRaw) as CustomerProfile;
    } catch {
      customer = null;
    }
  }
  const customerFirstName =
    customer?.full_name?.trim().split(/\s+/)[0] || "";

  // Scroll glassmorphism & compact header state
  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 24);
    };
    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  // Close open menus on outside click or Escape
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (navRef.current && !navRef.current.contains(event.target as Node)) {
        setOpenDropdown(null);
        setAccountMenuOpen(false);
        setIsMobileMenuOpen(false);
      }
    };
    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpenDropdown(null);
        setAccountMenuOpen(false);
        setIsMobileMenuOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleEscape);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleEscape);
    };
  }, []);

  // Close menus on route change
  useEffect(() => {
    const timer = window.setTimeout(() => {
      setOpenDropdown(null);
      setAccountMenuOpen(false);
      setIsMobileMenuOpen(false);
    }, 0);
    return () => window.clearTimeout(timer);
  }, [pathname]);

  // Subtle initial entrance animation
  useEffect(() => {
    if (!initialLoadAnimation) return;

    const logo = logoRef.current;
    const navItems = navItemsRef.current;

    if (logo) {
      gsap.fromTo(
        logo,
        { opacity: 0, x: -16 },
        { opacity: 1, x: 0, duration: 0.45, ease }
      );
    }

    if (navItems) {
      gsap.fromTo(
        navItems,
        { opacity: 0, y: -8 },
        { opacity: 1, y: 0, duration: 0.45, delay: 0.08, ease }
      );
    }
  }, [ease, initialLoadAnimation]);

  const handleLogoEnter = () => {
    const img = logoImgRef.current;
    if (!img) return;
    logoTweenRef.current?.kill();
    logoTweenRef.current = gsap.to(img, {
      scale: 1.05,
      duration: 0.25,
      ease,
      overwrite: "auto",
    });
  };

  const handleLogoLeave = () => {
    const img = logoImgRef.current;
    if (!img) return;
    logoTweenRef.current?.kill();
    logoTweenRef.current = gsap.to(img, {
      scale: 1,
      duration: 0.25,
      ease,
      overwrite: "auto",
    });
  };

  const isExternalLink = (href: string) => {
    if (!href) return false;
    return (
      href.startsWith("http://") ||
      href.startsWith("https://") ||
      href.startsWith("//") ||
      href.startsWith("mailto:") ||
      href.startsWith("tel:") ||
      href.startsWith("#")
    );
  };

  const isNextLink = (href?: string) => Boolean(href && !isExternalLink(href));
  const homeHref = items?.[0]?.href || "/";

  const normalizePath = (path: string) => {
    if (!path) return "/";
    const cleanPath = path.split("?")[0].split("#")[0];
    if (cleanPath.length > 1) {
      return cleanPath.replace(/\/+$/, "");
    }
    return "/";
  };

  const isPathActive = (href: string) => {
    if (!href || isExternalLink(href)) return false;
    const currentPath = normalizePath(pathname);
    const targetPath = normalizePath(href);
    if (targetPath === "/") return currentPath === "/";
    if (currentPath === targetPath) return true;
    return currentPath.startsWith(`${targetPath}/`);
  };

  const isItemActive = (item: PillNavItem) => {
    if (isPathActive(item.href)) return true;
    if (item.children?.length) {
      return item.children.some((child) => isPathActive(child.href));
    }
    return false;
  };

  const toggleDropdown = (label: string) => {
    setAccountMenuOpen(false);
    setOpenDropdown((current) => (current === label ? null : label));
  };

  const closeAllMenus = () => {
    setIsMobileMenuOpen(false);
    setOpenDropdown(null);
    setAccountMenuOpen(false);
  };

  const toggleMobileMenu = () => {
    setIsMobileMenuOpen((prev) => !prev);
    onMobileMenuClick?.();
  };

  // Do not render website navigation bar inside admin pages
  if (pathname?.startsWith("/admin")) {
    return null;
  }

  const renderDesktopItem = (item: PillNavItem, index: number) => {
    const isActive = isItemActive(item);
    const hasChildren = Boolean(item.children && item.children.length > 0);
    const isOpen = openDropdown === item.label;
    const isMultiColDropdown = (item.children?.length || 0) > 4;

    const pillClasses = `
      group/item
      relative
      inline-flex
      h-10
      items-center
      gap-1
      whitespace-nowrap
      rounded-full
      px-2.5
      2xl:px-3.5
      text-[12px]
      2xl:text-[13px]
      font-semibold
      tracking-[0.02em]
      transition-all
      duration-200
      ${
        isActive
          ? "bg-[#C9A45C]/15 ring-1 ring-[#C9A45C]/45"
          : "hover:bg-white/10"
      }
    `;

    const content = (
      <>
        <span
          className="transition-colors duration-200 group-hover/item:text-[var(--nav-hover-color)]"
          style={{
            color: isActive ? hoveredPillTextColor : pillTextColor,
          }}
        >
          {item.label}
        </span>

        {hasChildren && (
          <ChevronDown
            size={13}
            className={`transition-transform duration-200 ${
              isOpen ? "rotate-180" : "group-hover:rotate-180"
            }`}
            style={{
              color: isActive ? hoveredPillTextColor : pillTextColor,
            }}
          />
        )}

        {isActive && (
          <span
            aria-hidden="true"
            className="absolute bottom-1 left-1/2 h-[2.5px] w-4 -translate-x-1/2 rounded-full bg-[#C9A45C]"
          />
        )}
      </>
    );

    return (
      <li
        key={`${item.label}-${index}`}
        className="group relative"
        onMouseEnter={() => {
          if (hasChildren) {
            setOpenDropdown(item.label);
          }
        }}
        onMouseLeave={() => {
          if (hasChildren) {
            setOpenDropdown((curr) => (curr === item.label ? null : curr));
          }
        }}
      >
        {hasChildren ? (
          <>
            <button
              type="button"
              className={pillClasses}
              style={{
                background: isActive ? undefined : pillColor,
              }}
              onClick={() => toggleDropdown(item.label)}
              aria-expanded={isOpen}
              aria-label={item.ariaLabel || item.label}
            >
              {content}
            </button>

            {/* Desktop Dropdown / Mega Menu */}
            <div
              className={`
                absolute
                left-1/2
                top-[44px]
                z-[1100]
                -translate-x-1/2
                pt-2
                transition-all
                duration-200
                ${
                  isOpen
                    ? "visible translate-y-0 opacity-100"
                    : "invisible translate-y-2 opacity-0 pointer-events-none"
                }
                ${isMultiColDropdown ? "w-[470px]" : "w-[235px]"}
              `}
            >
              <div className="overflow-hidden rounded-2xl border border-[#C9A45C]/30 bg-[#032d1e]/98 p-2.5 shadow-[0_20px_50px_rgba(0,0,0,0.38)] backdrop-blur-xl">
                <div className="mb-2 flex items-center justify-between border-b border-white/10 px-3 pb-2 pt-1">
                  <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#C9A45C]">
                    {item.label}
                  </span>
                  {item.href && (
                    <Link
                      href={item.href}
                      onClick={() => setOpenDropdown(null)}
                      className="inline-flex items-center gap-1 text-[11px] font-semibold text-white/80 transition hover:text-[#C9A45C]"
                    >
                      Overview
                      <ArrowRight size={11} />
                    </Link>
                  )}
                </div>

                <div
                  className={
                    isMultiColDropdown
                      ? "grid grid-cols-2 gap-1"
                      : "flex flex-col gap-1"
                  }
                >
                  {item.children?.map((child) => {
                    const childActive = isPathActive(child.href);
                    return (
                      <Link
                        key={child.href}
                        href={child.href}
                        aria-label={child.ariaLabel || child.label}
                        onClick={() => setOpenDropdown(null)}
                        className={`
                          group/sub
                          flex
                          items-center
                          justify-between
                          gap-2
                          rounded-xl
                          px-3
                          py-2
                          text-[12px]
                          font-medium
                          transition-all
                          duration-150
                          ${
                            childActive
                              ? "bg-[#C9A45C] font-semibold text-[#043927]"
                              : "text-white/90 hover:bg-white/10 hover:text-[#fde047]"
                          }
                        `}
                      >
                        <span className="truncate">{child.label}</span>
                        <ArrowRight
                          size={12}
                          className={`shrink-0 transition-transform duration-150 ${
                            childActive
                              ? "opacity-100"
                              : "opacity-0 -translate-x-1 group-hover/sub:translate-x-0 group-hover/sub:opacity-80"
                          }`}
                        />
                      </Link>
                    );
                  })}
                </div>
              </div>
            </div>
          </>
        ) : isNextLink(item.href) ? (
          <Link
            href={item.href}
            aria-label={item.ariaLabel || item.label}
            className={pillClasses}
            style={{
              background: isActive ? undefined : pillColor,
            }}
          >
            {content}
          </Link>
        ) : (
          <a
            href={item.href}
            aria-label={item.ariaLabel || item.label}
            className={pillClasses}
            style={{
              background: isActive ? undefined : pillColor,
            }}
          >
            {content}
          </a>
        )}
      </li>
    );
  };

  const renderMobileItem = (item: PillNavItem) => {
    const hasChildren = Boolean(item.children && item.children.length > 0);
    const isActive = isItemActive(item);

    if (hasChildren) {
      const isOpen = openDropdown === item.label;

      return (
        <li key={item.label}>
          <button
            type="button"
            onClick={() => toggleDropdown(item.label)}
            aria-expanded={isOpen}
            className={`
              flex
              w-full
              items-center
              justify-between
              rounded-xl
              px-4
              py-3
              text-left
              text-sm
              font-semibold
              tracking-wide
              transition
              ${
                isActive
                  ? "bg-[#C9A45C]/20 text-[#fde047] ring-1 ring-[#C9A45C]/40"
                  : "text-white hover:bg-white/10"
              }
            `}
          >
            <span>{item.label}</span>
            <ChevronDown
              size={16}
              className={`transition-transform duration-200 ${
                isOpen ? "rotate-180 text-[#C9A45C]" : ""
              }`}
            />
          </button>

          {isOpen && (
            <div className="ml-3 mt-1 space-y-1 border-l border-[#C9A45C]/40 pl-3">
              {item.href && (
                <Link
                  href={item.href}
                  onClick={closeAllMenus}
                  className="block rounded-lg px-3 py-2 text-xs font-semibold text-[#C9A45C] hover:bg-white/10"
                >
                  {item.label} Overview →
                </Link>
              )}
              {item.children?.map((child) => {
                const childActive = isPathActive(child.href);
                return (
                  <Link
                    key={child.href}
                    href={child.href}
                    onClick={closeAllMenus}
                    className={`
                      block
                      rounded-lg
                      px-3
                      py-2
                      text-xs
                      font-medium
                      transition
                      ${
                        childActive
                          ? "bg-[#C9A45C] font-semibold text-[#043927]"
                          : "text-white/85 hover:bg-white/10 hover:text-white"
                      }
                    `}
                  >
                    {child.label}
                  </Link>
                );
              })}
            </div>
          )}
        </li>
      );
    }

    const linkClass = `
      block
      rounded-xl
      px-4
      py-3
      text-sm
      font-semibold
      tracking-wide
      transition
      ${
        isActive
          ? "bg-[#C9A45C] text-[#043927]"
          : "text-white hover:bg-white/10"
      }
    `;

    return (
      <li key={item.href}>
        {isNextLink(item.href) ? (
          <Link
            href={item.href}
            className={linkClass}
            onClick={closeAllMenus}
          >
            {item.label}
          </Link>
        ) : (
          <a
            href={item.href}
            className={linkClass}
            onClick={closeAllMenus}
          >
            {item.label}
          </a>
        )}
      </li>
    );
  };

  return (
    <header
      ref={navRef}
      style={
        {
          "--nav-hover-color": hoveredPillTextColor,
        } as React.CSSProperties
      }
      className={`fixed left-0 right-0 top-0 z-[1000] w-full ${className}`}
    >
      {/* Top Champagne-Gold Luxury Hairline */}
      <div
        aria-hidden="true"
        className="h-[2px] w-full bg-gradient-to-r from-[#C9A45C]/30 via-[#fde047]/90 to-[#C9A45C]/30"
      />

      <nav
        aria-label="Primary Navigation"
        className={`w-full transition-all duration-300 ${
          scrolled
            ? "border-b border-[#C9A45C]/25 shadow-[0_12px_36px_rgba(0,0,0,0.28)] backdrop-blur-xl"
            : "border-b border-white/10 shadow-[0_4px_20px_rgba(0,0,0,0.14)]"
        }`}
        style={{
          background: scrolled ? "rgba(4, 57, 39, 0.92)" : baseColor,
        }}
      >
        <div
          className={`mx-auto flex w-full max-w-[1640px] items-center justify-between gap-3 px-4 transition-all duration-300 sm:px-6 xl:px-8 ${
            scrolled ? "min-h-[68px]" : "min-h-[78px]"
          }`}
        >
          {/* ================================================== */}
          {/* LOGO */}
          {/* ================================================== */}

          {isNextLink(homeHref) ? (
            <Link
              href={homeHref}
              aria-label="HR Realty International Home"
              ref={logoRef}
              onMouseEnter={handleLogoEnter}
              onMouseLeave={handleLogoLeave}
              className="flex h-[54px] w-[170px] shrink-0 items-center justify-start overflow-hidden sm:h-[60px] sm:w-[195px] 2xl:w-[215px]"
            >
              <Image
                ref={logoImgRef}
                src={LOGO_SRC}
                alt="HR Realty International"
                width={215}
                height={60}
                priority
                unoptimized
                draggable={false}
                className="block h-full w-full object-contain object-left"
              />
            </Link>
          ) : (
            <a
              href={homeHref}
              aria-label="HR Realty International Home"
              ref={logoRef}
              onMouseEnter={handleLogoEnter}
              onMouseLeave={handleLogoLeave}
              className="flex h-[54px] w-[170px] shrink-0 items-center justify-start overflow-hidden sm:h-[60px] sm:w-[195px] 2xl:w-[215px]"
            >
              <Image
                ref={logoImgRef}
                src={LOGO_SRC}
                alt="HR Realty International"
                width={215}
                height={60}
                priority
                unoptimized
                draggable={false}
                className="block h-full w-full object-contain object-left"
              />
            </a>
          )}

          {/* ================================================== */}
          {/* DESKTOP NAV LINKS */}
          {/* ================================================== */}

          <div
            ref={navItemsRef}
            className="hidden min-w-0 flex-1 items-center justify-end gap-2 xl:flex 2xl:gap-3"
          >
            <ul
              role="menubar"
              className="m-0 flex list-none items-center gap-0.5 p-0 2xl:gap-1"
            >
              {items.map(renderDesktopItem)}
            </ul>

            <div className="ml-1 flex shrink-0 items-center gap-2 border-l border-white/15 pl-3">
              {/* Primary Visit CTA */}
              <Link
                href="/#contact"
                className="inline-flex h-10 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full bg-gradient-to-r from-[#C9A45C] to-[#dfc07a] px-4 text-[12px] font-bold tracking-wide text-[#043927] shadow-[0_6px_18px_rgba(201,164,92,0.3)] transition-all duration-200 hover:-translate-y-0.5 hover:brightness-105"
              >
                <MapPin size={13} />
                <span>Book Site Visit</span>
              </Link>

              {/* Customer Account Pill */}
              {customer ? (
                <div className="relative">
                  <button
                    type="button"
                    onClick={() => setAccountMenuOpen((p) => !p)}
                    aria-expanded={accountMenuOpen}
                    className="inline-flex h-10 items-center gap-1.5 whitespace-nowrap rounded-full border border-[#C9A45C]/65 bg-white/10 px-3.5 text-[12px] font-semibold text-white transition hover:border-white hover:bg-white hover:text-[#043927]"
                  >
                    <User className="h-3.5 w-3.5 text-[#C9A45C]" />
                    <span className="max-w-[88px] truncate">
                      {customerFirstName || "Profile"}
                    </span>
                    <ChevronDown
                      size={12}
                      className={`transition-transform ${
                        accountMenuOpen ? "rotate-180" : ""
                      }`}
                    />
                  </button>

                  {accountMenuOpen && (
                    <div className="absolute right-0 top-12 z-[1100] w-52 overflow-hidden rounded-2xl border border-[#C9A45C]/30 bg-[#032d1e]/98 p-2 shadow-2xl backdrop-blur-xl">
                      <div className="border-b border-white/10 px-3 py-2">
                        <p className="truncate text-xs font-bold text-white">
                          {customer.full_name}
                        </p>
                        <p className="truncate text-[11px] text-white/60">
                          {customer.email}
                        </p>
                      </div>
                      <Link
                        href="/profile"
                        onClick={() => setAccountMenuOpen(false)}
                        className="mt-1 flex items-center gap-2 rounded-xl px-3 py-2 text-xs font-medium text-white transition hover:bg-white/10 hover:text-[#fde047]"
                      >
                        <User size={14} className="text-[#C9A45C]" />
                        My Profile
                      </Link>
                      <button
                        type="button"
                        onClick={() => {
                          removeCustomerSession();
                          setAccountMenuOpen(false);
                        }}
                        className="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-left text-xs font-medium text-rose-300 transition hover:bg-rose-500/15"
                      >
                        <LogOut size={14} />
                        Sign Out
                      </button>
                    </div>
                  )}
                </div>
              ) : (
                <Link
                  href="/login"
                  className="inline-flex h-10 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full border border-white/30 px-3.5 text-[12px] font-semibold text-white transition-all duration-200 hover:border-[#C9A45C] hover:bg-[#C9A45C] hover:text-[#043927]"
                >
                  <User className="h-3.5 w-3.5" />
                  <span>Login</span>
                </Link>
              )}
            </div>
          </div>

          {/* ================================================== */}
          {/* MOBILE & TABLET RIGHT ACTIONS + HAMBURGER */}
          {/* ================================================== */}

          <div className="ml-auto flex items-center gap-2 xl:hidden">
            <Link
              href={customer ? "/profile" : "/login"}
              onClick={closeAllMenus}
              className="inline-flex h-10 items-center gap-1.5 rounded-full border border-[#C9A45C]/60 bg-white/10 px-3 text-xs font-semibold text-white transition hover:bg-[#C9A45C] hover:text-[#043927]"
            >
              <User className="h-3.5 w-3.5 text-[#C9A45C]" />
              <span className="max-w-[76px] truncate">
                {customer ? customerFirstName || "Profile" : "Login"}
              </span>
            </Link>

            <button
              type="button"
              onClick={toggleMobileMenu}
              aria-label="Toggle navigation menu"
              aria-expanded={isMobileMenuOpen}
              className="flex h-10 w-10 flex-col items-center justify-center gap-1.5 rounded-full border border-[#C9A45C] bg-[#C9A45C] text-[#043927] shadow-sm transition active:scale-95"
            >
              <span
                className={`block h-[2px] w-5 rounded-full bg-[#043927] transition-transform duration-200 ${
                  isMobileMenuOpen ? "translate-y-[4px] rotate-45" : ""
                }`}
              />
              <span
                className={`block h-[2px] w-5 rounded-full bg-[#043927] transition-transform duration-200 ${
                  isMobileMenuOpen ? "-translate-y-[4px] -rotate-45" : ""
                }`}
              />
            </button>
          </div>
        </div>
      </nav>

      {/* ==================================================== */}
      {/* MOBILE & TABLET DRAWER + BACKDROP */}
      {/* ==================================================== */}

      {isMobileMenuOpen && (
        <>
          <div
            aria-hidden="true"
            onClick={closeAllMenus}
            className="fixed inset-x-0 bottom-0 top-[70px] z-[998] bg-black/45 backdrop-blur-xs xl:hidden"
          />
          <div className="relative z-[999] mx-3 mt-2 max-h-[calc(100vh-96px)] overflow-y-auto rounded-2xl border border-[#C9A45C]/30 bg-[#032d1e]/98 p-3 shadow-[0_20px_50px_rgba(0,0,0,0.45)] backdrop-blur-xl xl:hidden">
            <ul className="m-0 flex list-none flex-col gap-1 p-0">
              {items.map(renderMobileItem)}

              <li className="mt-2 border-t border-white/10 pt-3">
                <Link
                  href="/#contact"
                  onClick={closeAllMenus}
                  className="flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#C9A45C] to-[#dfc07a] px-4 py-3 text-sm font-bold uppercase tracking-wide text-[#043927]"
                >
                  <MapPin size={16} />
                  Book Your Site Visit
                </Link>
              </li>

              {customer ? (
                <li className="mt-1.5 grid grid-cols-2 gap-2">
                  <Link
                    href="/profile"
                    onClick={closeAllMenus}
                    className="flex items-center justify-center gap-1.5 rounded-xl border border-[#C9A45C]/60 bg-white/10 px-3 py-2.5 text-xs font-semibold text-white"
                  >
                    <User size={14} className="text-[#C9A45C]" />
                    My Profile
                  </Link>
                  <button
                    type="button"
                    onClick={() => {
                      removeCustomerSession();
                      closeAllMenus();
                    }}
                    className="flex items-center justify-center gap-1.5 rounded-xl border border-rose-400/40 bg-rose-500/10 px-3 py-2.5 text-xs font-semibold text-rose-200"
                  >
                    <LogOut size={14} />
                    Sign Out
                  </button>
                </li>
              ) : (
                <li className="mt-1.5 grid grid-cols-2 gap-2">
                  <Link
                    href="/login"
                    onClick={closeAllMenus}
                    className="rounded-xl border border-white/25 px-3 py-2.5 text-center text-xs font-semibold text-white"
                  >
                    Customer Login
                  </Link>
                  <Link
                    href="/register"
                    onClick={closeAllMenus}
                    className="rounded-xl border border-[#C9A45C] px-3 py-2.5 text-center text-xs font-semibold text-[#C9A45C]"
                  >
                    Create Account
                  </Link>
                </li>
              )}
            </ul>
          </div>
        </>
      )}
    </header>
  );
};

export default PillNav;
