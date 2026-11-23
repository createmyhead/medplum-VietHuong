// SPDX-FileCopyrightText: Copyright Orangebot, Inc. and Medplum contributors
// SPDX-License-Identifier: Apache-2.0
import { applyDomLanguage } from './domTranslate';

describe('applyDomLanguage', () => {
  afterEach(() => {
    document.body.replaceChildren();
    applyDomLanguage('en');
  });

  test('translates UI text and restores English without touching code or data', () => {
    document.body.innerHTML =
      '<div>No results</div><pre>No results</pre><p>Jane Doe</p><input placeholder="Search" />';

    applyDomLanguage('vi');

    expect(document.querySelector('div')?.textContent).toBe('Không có kết quả');
    expect(document.querySelector('pre')?.textContent).toBe('No results');
    expect(document.querySelector('p')?.textContent).toBe('Jane Doe');
    expect(document.querySelector('input')?.getAttribute('placeholder')).toBe('Tìm kiếm');

    applyDomLanguage('en');

    expect(document.querySelector('div')?.textContent).toBe('No results');
    expect(document.querySelector('input')?.getAttribute('placeholder')).toBe('Search');
  });
});
