'use client';

import * as React from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { Button } from './button';
import { Divider } from './divider';
import { cn } from '@/lib/utils';
import { navigationConfig } from '@/config/demo-data';
import { motion, AnimatePresence } from 'framer-motion';
import { createPortal } from 'react-dom';
import { scrollToElement } from '@/lib/scroll';
import { useSession, signOut } from '@/lib/auth-client';
import { AuraLogo } from './logo';

const MotionLink = motion.create(Link);

export function Header() {
  const [isScrolled, setIsScrolled] = React.useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = React.useState(false);
  const [lastFocusedElement, setLastFocusedElement] = React.useState<HTMLElement | null>(null);
  const [mounted, setMounted] = React.useState(false);
  const router = useRouter();
  const pathname = usePathname();
  const mobileMenuRef = React.useRef<HTMLDivElement>(null);
  const menuButtonRef = React.useRef<HTMLButtonElement>(null);
  const closeButtonRef = React.useRef<HTMLButtonElement>(null);
  const { data: session } = useSession();

  const isActiveRoute = React.useCallback(
    (href: string) => {
      if (href === '/') return pathname === '/';
      return pathname === href || pathname.startsWith(`${href}/`);
    },
    [pathname]
  );

  React.useEffect(() => {
    let rafId: number | null = null;
    const handleScroll = () => {
      if (rafId !== null) return;
      rafId = window.requestAnimationFrame(() => {
        setIsScrolled(window.scrollY > 20);
        rafId = null;
      });
    };
    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', handleScroll);
      if (rafId !== null) window.cancelAnimationFrame(rafId);
    };
  }, []);

  React.useEffect(() => {
    setMounted(true);
  }, []);

  React.useEffect(() => {
    if (isMobileMenuOpen) {
      setLastFocusedElement(document.activeElement as HTMLElement);
      document.body.style.overflow = 'hidden';
      closeButtonRef.current?.focus();
    } else {
      document.body.style.overflow = '';
      lastFocusedElement?.focus();
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [isMobileMenuOpen]);

  React.useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (!isMobileMenuOpen) return;
      if (event.key === 'Escape') {
        setIsMobileMenuOpen(false);
      }
      if (event.key === 'Tab') {
        const focusableElements = mobileMenuRef.current?.querySelectorAll<HTMLElement>(
          'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])'
        );
        if (!focusableElements || focusableElements.length === 0) return;
        const firstElement = focusableElements[0];
        const lastElement = focusableElements[focusableElements.length - 1];
        if (event.shiftKey && document.activeElement === firstElement) {
          event.preventDefault();
          lastElement.focus();
        } else if (!event.shiftKey && document.activeElement === lastElement) {
          event.preventDefault();
          firstElement.focus();
        }
      }
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [isMobileMenuOpen]);

  const toggleMobileMenu = () => {
    setIsMobileMenuOpen((prev) => !prev);
  };

  const handleCTAClick = (href: string, e?: React.MouseEvent) => {
    if (href.startsWith('#')) {
      e?.preventDefault();
      scrollToElement(href.slice(1));
    } else {
      router.push(href);
    }
  };

  return (
    <header
      className={cn(
        'fixed top-0 left-0 right-0 z-[var(--z-fixed)] transition-all duration-[var(--transition-normal)]',
        isScrolled 
          ? 'bg-background/95 backdrop-blur-xl border-b border-border/50 shadow-[var(--shadow-lg)]' 
          : 'bg-background/80 backdrop-blur-lg border-b border-border/30 shadow-[0_4px_20px_-4px_rgba(0,0,0,0.4)]'
      )}
      role="banner"
    >
      <nav className="mx-auto max-w-[var(--container-full)] px-[var(--container-padding)]" aria-label="Main navigation">
        <div className="flex h-[var(--header-height)] items-center justify-between">
          <div className="flex items-center gap-6 xl:gap-8 min-w-0">
            <Link
              href="/"
              className="flex items-center gap-2 focus-ring shrink-0"
              aria-label="AURA FITNESS Home"
            >
              <AuraLogo size={32} />
              <span className="text-xl sm:text-2xl font-display font-bold tracking-tight text-foreground whitespace-nowrap">AURA FITNESS</span>
            </Link>

            <div className="hidden lg:flex lg:items-center lg:gap-5 xl:gap-6">
              {navigationConfig.main.map((item) => {
                const active = isActiveRoute(item.href);
                return (
                  <Link
                    key={item.name}
                    href={item.href}
                    aria-current={active ? 'page' : undefined}
                    className={cn(
                      'relative text-sm font-medium whitespace-nowrap transition-colors duration-[var(--transition-fast)] focus-ring rounded-md px-2 py-1 after:absolute after:bottom-0 after:left-0 after:w-0 after:h-0.5 after:bg-primary after:transition-all hover:after:w-full',
                      active
                        ? 'text-foreground after:w-full'
                        : 'text-muted-foreground hover:text-foreground'
                    )}
                  >
                    {item.name}
                  </Link>
                );
              })}
            </div>
          </div>

          <div className="flex items-center gap-3 sm:gap-4 shrink-0">
            {session?.user ? (
              <>
                <Link
                  href="/dashboard"
                  className="hidden sm:block text-sm font-medium whitespace-nowrap text-muted-foreground hover:text-foreground transition-colors focus-ring rounded-md px-3 py-2"
                >
                  Dashboard
                </Link>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => signOut({ fetchOptions: { onSuccess: () => router.push('/') } })}
                  className="text-sm font-medium whitespace-nowrap text-muted-foreground hover:text-foreground"
                >
                  Sign Out
                </Button>
              </>
            ) : (
              <>
                <Link
                  href={navigationConfig.cta.secondary?.href || '/login'}
                  className="hidden sm:block text-sm font-medium whitespace-nowrap text-muted-foreground hover:text-foreground transition-colors focus-ring rounded-md px-3 py-2"
                >
                  {navigationConfig.cta.secondary?.label || 'Log in'}
                </Link>
                <Button
                  asChild
                  size="sm"
                  className="hover-glow-primary whitespace-nowrap"
                >
                  <Link href={navigationConfig.cta.primary.href}>
                    {navigationConfig.cta.primary.label}
                  </Link>
                </Button>
              </>
            )}

            <button
              ref={menuButtonRef}
              className="lg:hidden p-2 rounded-lg text-muted-foreground hover:bg-muted hover:text-foreground transition-colors focus-ring"
              onClick={toggleMobileMenu}
              aria-expanded={isMobileMenuOpen}
              aria-controls="mobile-menu"
              aria-label={isMobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            >
              <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                {isMobileMenuOpen ? (
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                ) : (
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
                )}
              </svg>
            </button>
          </div>
        </div>

        {mounted && createPortal(
        <AnimatePresence>
          {isMobileMenuOpen && (
            <motion.div
              ref={mobileMenuRef}
              id="mobile-menu"
              tabIndex={-1}
              className="lg:hidden fixed inset-0 z-[var(--z-modal)] bg-background/98 backdrop-blur-md"
              aria-label="Mobile navigation"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              onClick={() => setIsMobileMenuOpen(false)}
              style={{ maxWidth: '100vw' }}
            >
              <div className="relative h-full flex flex-col" onClick={(e) => e.stopPropagation()}>
                <div className="flex items-center justify-between h-[var(--header-height)] px-[var(--container-padding)] border-b border-border">
                  <Link
                    href="/"
                    className="flex items-center gap-2 focus-ring"
                    aria-label="AURA FITNESS Home"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <AuraLogo size={32} />
                    <span className="text-xl font-display font-bold tracking-tight text-foreground">AURA FITNESS</span>
                  </Link>
                  <button
                    ref={closeButtonRef}
                    className="p-2 rounded-lg text-muted-foreground hover:bg-muted hover:text-foreground transition-colors focus-ring"
                    onClick={toggleMobileMenu}
                    aria-expanded={isMobileMenuOpen}
                    aria-controls="mobile-menu"
                    aria-label="Close navigation menu"
                  >
                    <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                    </svg>
                  </button>
                </div>

                <div className="flex-1 overflow-y-auto py-8 px-[var(--container-padding)] space-y-6">
                  <nav className="space-y-3" aria-label="Mobile menu links">
                    {navigationConfig.mobile.map((item, index) => {
                      const active = isActiveRoute(item.href);
                      return (
                        <MotionLink
                          key={item.name}
                          href={item.href}
                          aria-current={active ? 'page' : undefined}
                          className={cn(
                            'block px-4 py-4 text-lg font-medium rounded-[var(--radius-card)] glass-card metallic-border-subtle transition-colors focus-ring',
                            active ? 'text-primary border-l-2 border-primary' : 'text-foreground hover:text-primary'
                          )}
                          onClick={(e) => { e.stopPropagation(); setIsMobileMenuOpen(false); }}
                          initial={{ opacity: 0, x: -20 }}
                          animate={{ opacity: 1, x: 0 }}
                          transition={{ duration: 0.3, delay: 0.05 * index }}
                          whileHover={{ x: 8 }}
                        >
                          {item.name}
                        </MotionLink>
                      );
                    })}
                  </nav>

                  <Divider className="my-2" />

                  <div className="space-y-4 pt-4">
                    {session?.user ? (
                      <>
                        <MotionLink
                          href="/dashboard"
                          className="text-center text-base font-medium text-muted-foreground hover:text-foreground transition-colors focus-ring block py-3 rounded-[var(--radius-card)] glass-card metallic-border-subtle"
                          onClick={(e) => { e.stopPropagation(); setIsMobileMenuOpen(false); }}
                          initial={{ opacity: 0, y: 10 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ duration: 0.3, delay: 0.15 }}
                        >
                          Dashboard
                        </MotionLink>
                        <motion.button
                          className="w-full py-3 rounded-[var(--radius-button)] border-2 border-border bg-transparent text-foreground font-medium hover:bg-muted hover:text-foreground transition-colors focus-ring"
                          onClick={(e) => { e.stopPropagation(); signOut({ fetchOptions: { onSuccess: () => { setIsMobileMenuOpen(false); router.push('/'); } } }); }}
                          initial={{ opacity: 0, y: 10 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ duration: 0.3, delay: 0.2 }}
                          whileHover={{ scale: 1.02 }}
                          whileTap={{ scale: 0.98 }}
                        >
                          Sign Out
                        </motion.button>
                      </>
                    ) : (
                      <>
                        <MotionLink
                          href={navigationConfig.cta.secondary?.href || '/login'}
                          className="text-center text-base font-medium text-muted-foreground hover:text-foreground transition-colors focus-ring block py-3 rounded-[var(--radius-card)] glass-card metallic-border-subtle"
                          onClick={(e) => { e.stopPropagation(); setIsMobileMenuOpen(false); }}
                          initial={{ opacity: 0, y: 10 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ duration: 0.3, delay: 0.15 }}
                        >
                          {navigationConfig.cta.secondary?.label || 'Log in to your account'}
                        </MotionLink>
                        <motion.button
                          className="w-full py-3 rounded-[var(--radius-button)] bg-primary text-primary-foreground font-medium hover:bg-primary-hover transition-colors focus-ring hover-glow-primary"
                          onClick={(e) => { e.stopPropagation(); handleCTAClick(navigationConfig.cta.primary.href, e); setIsMobileMenuOpen(false); }}
                          initial={{ opacity: 0, y: 10 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ duration: 0.3, delay: 0.2 }}
                          whileHover={{ scale: 1.02 }}
                          whileTap={{ scale: 0.98 }}
                        >
                          {navigationConfig.cta.primary.label}
                        </motion.button>
                      </>
                    )}
                  </div>

                  <div className="pt-6 border-t border-border flex items-center justify-center gap-6">
                    {navigationConfig.mobile
                      .filter(item => ['Instagram', 'Facebook', 'Twitter', 'YouTube'].includes(item.name))
                      .map((item) => (
                        <motion.a
                          key={item.name}
                          href={item.href}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-muted-foreground hover:text-primary transition-colors focus-ring p-2 rounded-full glass-card"
                          onClick={(e) => e.stopPropagation()}
                          initial={{ opacity: 0, y: 10 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ duration: 0.3, delay: 0.25 }}
                          whileHover={{ scale: 1.2, y: -2 }}
                          aria-label={item.name}
                        >
                          <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                            {item.name === 'Instagram' && (
                              <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z" />
                            )}
                            {item.name === 'Facebook' && (
                              <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z" />
                            )}
                            {item.name === 'Twitter' && (
                              <path d="M23 3a10.9 10.9 0 01-3.14 1.53 4.48 4.48 0 00-7.86 3v1A10.66 10.66 0 013 4s-4 9 5 13a11.64 11.64 0 01-7 2c9 5 20 0 20-11.5a4.5 4.5 0 00-.08-.83A7.72 7.72 0 0023 3z" />
                            )}
                            {item.name === 'YouTube' && (
                              <path d="M23.498 6.186a3.166 3.166 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.17 3.17 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.166 3.166 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.152 3.152 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z" />
                            )}
                          </svg>
                        </motion.a>
                      ))}
                  </div>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>,
        document.body
        )}
      </nav>
    </header>
  );
}