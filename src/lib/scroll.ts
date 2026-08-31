'use client';

export function scrollToElement(elementId: string, offset = 80) {
  const element = document.getElementById(elementId);
  if (element) {
    const elementPosition = element.getBoundingClientRect().top + window.scrollY;
    const offsetPosition = elementPosition - offset;
    window.scrollTo({
      top: offsetPosition,
      behavior: 'smooth',
    });
  }
}

export function handleNavigationClick(href: string, router: ReturnType<typeof import('next/navigation').useRouter>) {
  if (href.startsWith('#')) {
    scrollToElement(href.slice(1));
  } else {
    router.push(href);
  }
}