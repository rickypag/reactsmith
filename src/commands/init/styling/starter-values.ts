/** The file of the starter values, in the shared styles folder. */
export const STARTER_FILE = 'variables.css';

/**
 * The design values every app shares, as plain CSS variables: they work in CSS files, in style objects and with any
 * styling library. They are a starting point: the project and its design own them from here on.
 */
export const STARTER_VALUES = `/* The values the design shares. Change them to match it, and add what it needs. */
:root {
  /* Colors */
  --color-primary: #2563eb;
  --color-secondary: #64748b;
  --color-bg: #ffffff;
  --color-surface: #f8fafc;
  --color-text: #0f172a;
  --color-border: #e2e8f0;
  --color-danger: #dc2626;

  /* Text styles: weight, size / line height and family in one value, used as "font: var(--type-body)" */
  --font-sans: system-ui, -apple-system, 'Segoe UI', sans-serif;
  --type-heading: 600 1.5rem/1.25 var(--font-sans);
  --type-body: 400 1rem/1.5 var(--font-sans);
  --type-label: 500 0.875rem/1.25 var(--font-sans);

  /* Spacing */
  --space-1: 0.25rem;
  --space-2: 0.5rem;
  --space-3: 0.75rem;
  --space-4: 1rem;
  --space-6: 1.5rem;
  --space-8: 2rem;

  /* Radius */
  --radius-sm: 0.25rem;
  --radius: 0.5rem;
  --radius-lg: 0.75rem;
  --radius-full: 9999px;
}
`;
