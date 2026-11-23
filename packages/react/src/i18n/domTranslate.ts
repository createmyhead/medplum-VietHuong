// SPDX-FileCopyrightText: Copyright Orangebot, Inc. and Medplum contributors
// SPDX-License-Identifier: Apache-2.0
import { useEffect } from 'react';
import type { AppLanguage } from './language';
import { translate, useAppLanguage } from './language';
import { vi } from './vi';

const TEXT_ATTRS = ['placeholder', 'title', 'aria-label', 'aria-placeholder', 'alt'] as const;

const SKIP_SELECTOR = [
  'script',
  'style',
  'textarea',
  'input',
  'select',
  'option',
  'code',
  'pre',
  'noscript',
  '[contenteditable="true"]',
  '.cm-editor',
  '.cm-content',
  '.monaco-editor',
].join(',');

type RememberedText = Text & { __i18nOriginal?: string };

let translatedOnce = false;

function isUiString(text: string): boolean {
  if (Object.prototype.hasOwnProperty.call(vi, text)) {
    return true;
  }
  // Match strings the translator can rewrite via prefix/suffix/composition rules.
  return translate('vi', text) !== text;
}

/**
 * Rewrites rendered UI copy when Vietnamese is selected.
 * Only exact Medplum UI strings are replaced, so clinical data and JSON stay untouched.
 * @param language - The active application language.
 */
export function applyDomLanguage(language: AppLanguage): void {
  if (typeof document === 'undefined' || !document.body) {
    return;
  }
  if (language !== 'vi' && !translatedOnce) {
    return;
  }
  translatedOnce = true;
  translateElement(document.body, language);
}

function translateElement(element: Element, language: AppLanguage): void {
  translateAttributes(element, language);
  if (element.matches(SKIP_SELECTOR)) {
    return;
  }

  for (const child of element.childNodes) {
    if (child.nodeType === Node.TEXT_NODE) {
      translateText(child as RememberedText, language);
    } else if (child.nodeType === Node.ELEMENT_NODE) {
      translateElement(child as Element, language);
    }
  }
}

function translateAttributes(element: Element, language: AppLanguage): void {
  for (const attr of TEXT_ATTRS) {
    const current = element.getAttribute(attr);
    if (current == null) {
      continue;
    }
    const storedName = `data-i18n-${attr}`;
    const core = current.replace(/\u00a0/g, ' ').trim();
    if (!element.hasAttribute(storedName)) {
      if (!isUiString(core)) {
        continue;
      }
      element.setAttribute(storedName, current);
    } else if (isUiString(core)) {
      const storedCore = (element.getAttribute(storedName) ?? '').replace(/\u00a0/g, ' ').trim();
      if (core !== storedCore) {
        element.setAttribute(storedName, current);
      }
    }
    const original = element.getAttribute(storedName) ?? current;
    const originalCore = original.replace(/\u00a0/g, ' ').trim();
    const resolved = language === 'vi' ? translate('vi', originalCore) : original;
    if (element.getAttribute(attr) !== resolved) {
      element.setAttribute(attr, resolved);
    }
  }
}

function translateText(node: RememberedText, language: AppLanguage): void {
  const parent = node.parentElement;
  if (!parent || parent.closest(SKIP_SELECTOR)) {
    return;
  }
  const raw = node.textContent ?? '';
  const core = raw.replace(/\u00a0/g, ' ').trim();
  if (node.__i18nOriginal === undefined) {
    if (!core || !isUiString(core)) {
      return;
    }
    node.__i18nOriginal = raw;
  } else if (core && isUiString(core)) {
    const storedCore = node.__i18nOriginal.replace(/\u00a0/g, ' ').trim();
    if (core !== storedCore) {
      node.__i18nOriginal = raw;
    }
  }
  const original = node.__i18nOriginal;
  if (language !== 'vi') {
    if (node.textContent !== original) {
      node.textContent = original;
    }
    return;
  }
  const originalCore = original.replace(/\u00a0/g, ' ').trim();
  const translated = translate('vi', originalCore);
  if (translated === originalCore) {
    return;
  }
  const leading = original.match(/^\s*/)?.[0] ?? '';
  const trailing = original.match(/\s*$/)?.[0] ?? '';
  const next = `${leading}${translated}${trailing}`;
  if (node.textContent !== next) {
    node.textContent = next;
  }
}

/**
 * Keeps the document in sync with the selected language, including text React renders later.
 */
export function useDomTranslator(): void {
  const language = useAppLanguage();

  useEffect(() => {
    document.documentElement.lang = language;
    let frame = 0;
    let applying = false;
    let pending = false;

    const run = (): void => {
      applying = true;
      try {
        applyDomLanguage(language);
      } finally {
        applying = false;
      }
      if (pending) {
        pending = false;
        schedule();
      }
    };

    const schedule = (): void => {
      if (applying) {
        pending = true;
        return;
      }
      if (frame) {
        return;
      }
      frame = window.requestAnimationFrame(() => {
        frame = 0;
        run();
      });
    };

    if (language !== 'vi') {
      applyDomLanguage('en');
      return;
    }

    run();
    const observer = new MutationObserver(schedule);
    observer.observe(document.body, {
      subtree: true,
      childList: true,
      characterData: true,
      attributes: true,
      attributeFilter: [...TEXT_ATTRS],
    });
    return () => {
      observer.disconnect();
      if (frame) {
        window.cancelAnimationFrame(frame);
      }
    };
  }, [language]);
}
