"use client";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  ChevronDown,
  Dices,
  UserRound,
  LogOut,
  Menu,
  MessageCircle,
  Users,
  X,
} from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import ThemeToggle from "@/components/layout/ThemeToggle";
import { cn } from "@/lib/utils";
import { ROUTES } from "@/lib/routes";
import { useAuth } from "@/auth/useAuth";

interface NavItem {
  label: string;
  to: string;
  /** Other routes that belong to this item, e.g. the quiz results page. */
  related?: readonly string[];
}

// Main links stay in the bar. Social links live in the profile dropdown.
const NAV_ITEMS: readonly NavItem[] = [
  { label: "Home", to: ROUTES.home },
  { label: "Find a Game", to: ROUTES.findGame, related: [ROUTES.recommendations] },
  // Nested routes (/game-nights/new, /game-nights/42) also highlight this via matchesRoute.
  { label: "Game Nights", to: ROUTES.gameNights },
  { label: "Browse", to: ROUTES.browse },
  { label: "My Collection", to: ROUTES.collection },
];

const SOCIAL_ITEMS = [
  { label: "Friends", to: ROUTES.friends, icon: Users },
  { label: "Messages", to: ROUTES.messages, icon: MessageCircle },
] as const;

const MOBILE_MENU_ID = "mobile-navigation";
const PROFILE_MENU_ID = "profile-menu";

// Soft brand-colored glow used on hover across the navbar
const HOVER_GLOW = "hover:shadow-[0_0_18px_-4px_var(--color-brand)]";

/** Exact match or a nested route ("/friends/42" belongs to "/friends"). Home only matches "/". */
function matchesRoute(pathname: string | null, route: string): boolean {
  if (!pathname) return false;
  if (route === ROUTES.home) return pathname === ROUTES.home;
  return pathname === route || pathname.startsWith(`${route}/`);
}

function isNavItemActive(item: NavItem, pathname: string | null): boolean {
  return [item.to, ...(item.related ?? [])].some((route) =>
    matchesRoute(pathname, route)
  );
}

function navLinkClass(isActive: boolean) {
  return cn(
    "rounded-lg px-4 py-2 text-base font-medium whitespace-nowrap transition-colors duration-200 focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none",
    isActive
      ? "text-brand-text"
      : "text-muted-foreground hover:text-brand-text"
  );
}

function menuItemClass(isActive = false) {
  return cn(
    "flex w-full items-center gap-3 rounded-lg px-3 py-2 text-left text-sm font-medium transition-[color,background-color,box-shadow] duration-200 focus-visible:bg-brand-soft focus-visible:outline-none",
    isActive
      ? "bg-brand-soft text-brand-text"
      : "text-foreground hover:bg-brand-soft hover:text-brand-text",
    "hover:shadow-[0_0_14px_-6px_var(--color-brand)]"
  );
}

function getInitials(name?: string | null) {
  if (!name) return "?";
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("");
}

function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const profileRef = useRef<HTMLDivElement>(null);
  const profileButtonRef = useRef<HTMLButtonElement>(null);

  const { session, signOut } = useAuth();
  const router = useRouter();
  const pathname = usePathname();

  const closeAll = () => {
    setMenuOpen(false);
    setProfileOpen(false);
  };

  const previousPage =
    !pathname || pathname === ROUTES.login || pathname === ROUTES.register
      ? ROUTES.home
      : pathname;

  const loginHref = `${ROUTES.login}?next=${encodeURIComponent(previousPage)}`;

  function handleLogout() {
    signOut();
    closeAll();
    router.replace(ROUTES.login);
  }

  // Escape closes whichever menu is open
  useEffect(() => {
    if (!menuOpen && !profileOpen) return;

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      if (profileOpen) profileButtonRef.current?.focus();
      setMenuOpen(false);
      setProfileOpen(false);
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [menuOpen, profileOpen]);

  // Clicking outside the profile dropdown closes it
  useEffect(() => {
    if (!profileOpen) return;

    const onPointerDown = (event: PointerEvent) => {
      if (!profileRef.current?.contains(event.target as Node)) {
        setProfileOpen(false);
      }
    };

    document.addEventListener("pointerdown", onPointerDown);
    return () => document.removeEventListener("pointerdown", onPointerDown);
  }, [profileOpen]);

  return (
    <header className="sticky top-0 z-40 border-b bg-card/95 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-7xl items-center gap-4 px-4 sm:px-6 lg:h-20 lg:px-8">
        {/* Logo */}
        <Link
          href={ROUTES.home}
          onClick={closeAll}
          className="group flex items-center gap-3 rounded-lg focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none"
        >
          <span className="flex size-10 items-center justify-center rounded-xl bg-brand text-brand-foreground transition-shadow duration-200 group-hover:shadow-[0_0_20px_-2px_var(--color-brand)]">
            <Dices
              className="size-5 transition-transform duration-300 group-hover:rotate-12"
              aria-hidden="true"
            />
          </span>
          <span className="font-heading text-xl font-bold tracking-tight">
            GameNight
          </span>
        </Link>

        {/* Desktop links */}
        <nav aria-label="Main" className="mx-auto hidden lg:block">
          <ul className="flex items-center gap-1">
            {NAV_ITEMS.map((item) => {
              const active = isNavItemActive(item, pathname);
              return (
                <li key={item.to}>
                  <Link
                    href={item.to}
                    aria-current={active ? "page" : undefined}
                    className={navLinkClass(active)}
                  >
                    {item.label}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>

        <div className="ml-auto flex items-center gap-2 lg:ml-0">
          <ThemeToggle />
          {session ? (
            /* Profile dropdown */
            <div ref={profileRef} className="relative">
              <button
                ref={profileButtonRef}
                type="button"
                aria-expanded={profileOpen}
                aria-controls={PROFILE_MENU_ID}
                aria-label="Account menu"
                onClick={() => {
                  setMenuOpen(false);
                  setProfileOpen((open) => !open);
                }}
                className={cn(
                  "flex items-center gap-1.5 rounded-full p-1 pr-2 transition-shadow duration-200 focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none",
                  "hover:shadow-[0_0_0_3px_var(--color-brand-soft),0_0_22px_-4px_var(--color-brand)]",
                  profileOpen &&
                    "shadow-[0_0_0_3px_var(--color-brand-soft),0_0_22px_-4px_var(--color-brand)]"
                )}
              >
                <span className="flex size-9 items-center justify-center rounded-full bg-brand text-sm font-bold text-brand-foreground">
                  {getInitials(session.user.name)}
                </span>
                <ChevronDown
                  aria-hidden="true"
                  className={cn(
                    "size-4 text-muted-foreground transition-transform duration-200",
                    profileOpen && "rotate-180"
                  )}
                />
              </button>

              <div
                id={PROFILE_MENU_ID}
                className={cn(
                  "absolute top-full right-0 mt-2 w-64 origin-top-right rounded-2xl border bg-card p-2 shadow-xl transition duration-150 ease-out",
                  profileOpen
                    ? "visible translate-y-0 scale-100 opacity-100"
                    : "pointer-events-none invisible -translate-y-1 scale-95 opacity-0"
                )}
              >
                {/* Account header */}
                <div className="flex items-center gap-3 px-3 py-3">
                  <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-brand text-sm font-bold text-brand-foreground">
                    {getInitials(session.user.name)}
                  </span>
                  <div className="min-w-0">
                    <p className="truncate font-semibold" title={session.user.name}>
                      {session.user.name}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      Signed in
                    </p>
                  </div>
                </div>

                <div className="my-1 h-px bg-border" />

                {/* Social */}
                <p className="px-3 pt-2 pb-1 text-xs font-semibold tracking-wider text-muted-foreground uppercase">
                  Social
                </p>
                <ul>
                  {SOCIAL_ITEMS.map(({ label, to, icon: Icon }) => (
                    <li key={to}>
                      <Link
                        href={to}
                        onClick={closeAll}
                        aria-current={
                          matchesRoute(pathname, to) ? "page" : undefined
                        }
                        className={menuItemClass(matchesRoute(pathname, to))}
                      >
                        <Icon className="size-4" aria-hidden="true" />
                        {label}
                      </Link>
                    </li>
                  ))}
                </ul>

                <div className="my-1 h-px bg-border" />

                {/* Account */}
                <ul>
                  <li>
                    <Link
                      href={ROUTES.profile}
                      onClick={closeAll}
                      aria-current={
                        pathname === ROUTES.profile ? "page" : undefined
                      }
                      className={menuItemClass(pathname === ROUTES.profile)}
                    >
                      <UserRound className="size-4" aria-hidden="true" />
                      Profile
                    </Link>
                  </li>
                  <li>
                    <button
                      type="button"
                      onClick={handleLogout}
                      className={menuItemClass()}
                    >
                      <LogOut className="size-4" aria-hidden="true" />
                      Log Out
                    </button>
                  </li>
                </ul>
              </div>
            </div>
          ) : (
            <Link
              href={loginHref}
              onClick={closeAll}
              className={cn(
                buttonVariants({ variant: "outline" }),
                "h-10 rounded-xl border-brand-text px-5 font-semibold text-brand-text transition-shadow duration-200 hover:bg-brand-soft",
                HOVER_GLOW
              )}
            >
              Log In
            </Link>
          )}

          {/* Mobile hamburger */}
          <button
            type="button"
            className={cn(
              buttonVariants({ variant: "ghost", size: "icon-lg" }),
              "lg:hidden"
            )}
            aria-expanded={menuOpen}
            aria-controls={MOBILE_MENU_ID}
            aria-label={menuOpen ? "Close menu" : "Open menu"}
            onClick={() => {
              setProfileOpen(false);
              setMenuOpen((open) => !open);
            }}
          >
            {menuOpen ? <X aria-hidden="true" /> : <Menu aria-hidden="true" />}
          </button>
        </div>
      </div>

      {/* Mobile menu: main links only (social + account live in the profile dropdown) */}
      {menuOpen && (
        <nav
          id={MOBILE_MENU_ID}
          aria-label="Main"
          className="border-t bg-card lg:hidden"
        >
          <ul className="mx-auto flex max-w-7xl flex-col gap-1 px-4 py-3 sm:px-6">
            {NAV_ITEMS.map((item) => {
              const active = isNavItemActive(item, pathname);
              return (
                <li key={item.to}>
                  <Link
                    href={item.to}
                    onClick={closeAll}
                    aria-current={active ? "page" : undefined}
                    className={cn(navLinkClass(active), "block")}
                  >
                    {item.label}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>
      )}
    </header>
  );
}

export default Navbar;