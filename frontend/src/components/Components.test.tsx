import { describe, expect, it } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import { MemoryRouter } from 'react-router-dom';
import axe from 'axe-core';
import BrandLogo from './BrandLogo';
import Disclaimer, { DISCLAIMER_TEXT } from './Disclaimer';
import EmptyState from './EmptyState';
import ErrorBanner, { WarningBanner } from './ErrorBanner';
import { ClassificationBadge, StatusBadge, VerificationBadge } from './StatusBadge';
import Landing from '../pages/Landing';
import Login from '../pages/Login';
import Register from '../pages/Register';
import { sanitizeReportHtml } from '../utils/sanitizeHtml';

describe('UI components and accessibility landmarks', () => {
  it('renders BrandLogo variants cleanly', () => {
    const lockup = renderToStaticMarkup(<BrandLogo variant="lockup" />);
    expect(lockup).toContain('/logo.png');
    expect(lockup).toContain('/logo-text.png');

    const mark = renderToStaticMarkup(<BrandLogo variant="mark" />);
    expect(mark).toContain('/logo.png');
    expect(mark).not.toContain('/logo-text.png');
  });

  it('renders status, classification and verification badges', () => {
    expect(renderToStaticMarkup(<StatusBadge value="completed" />)).toContain('Completed');
    expect(renderToStaticMarkup(<ClassificationBadge value="CONDITIONAL_CONFLICT" />)).toContain(
      'Conditional conflict',
    );
    expect(renderToStaticMarkup(<VerificationBadge value="verified" />)).toContain('Verified');
  });

  it('renders alerts, empty state and legal disclaimer', () => {
    const errHtml = renderToStaticMarkup(<ErrorBanner message="Bad request" />);
    expect(errHtml).toContain('role="alert"');
    expect(errHtml).toContain('Bad request');

    const warnHtml = renderToStaticMarkup(<WarningBanner message="Check version" />);
    expect(warnHtml).toContain('Check version');

    const emptyHtml = renderToStaticMarkup(<EmptyState title="Empty" message="Nothing yet" />);
    expect(emptyHtml).toContain('Empty');

    const discHtml = renderToStaticMarkup(<Disclaimer compact />);
    expect(discHtml).toContain(DISCLAIMER_TEXT);
  });

  it('renders Landing, Login and Register with skip link and main landmark', () => {
    for (const element of [<Landing />, <Login />, <Register />]) {
      const html = renderToStaticMarkup(<MemoryRouter>{element}</MemoryRouter>);
      expect(html).toContain('class="skip-link"');
      expect(html).toContain('id="main-content"');
    }
  });

  it('sanitizes dangerous tags and attributes from report HTML', () => {
    const dirty =
      '<p onclick="alert(1)">Summary</p><script>alert(2)</script><a href="javascript:alert(3)">Link</a>';
    const clean = sanitizeReportHtml(dirty);
    expect(clean).not.toContain('<script');
    expect(clean).not.toContain('onclick');
    expect(clean).not.toContain('javascript:');
    expect(clean).toContain('Summary');
  });

  it('passes automated accessibility checks on the landing page', async () => {
    Object.defineProperty(HTMLCanvasElement.prototype, 'getContext', {
      configurable: true,
      value: () => null,
    });
    document.body.innerHTML = renderToStaticMarkup(
      <MemoryRouter>
        <Landing />
      </MemoryRouter>,
    );
    const results = await axe.run(document.body, {
      runOnly: {
        type: 'tag',
        values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'],
      },
    });
    expect(results.violations.map((violation) => violation.id)).toEqual([]);
  });
});
