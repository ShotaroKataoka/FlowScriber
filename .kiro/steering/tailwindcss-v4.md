# TailwindCSS v4 Best Practices

## Version & Browser Support

**Version**: TailwindCSS v4.0+
**Browser Requirements**: Safari 16.4+, Chrome 111+, Firefox 128+

TailwindCSS v4 uses modern CSS features like `@property` and `color-mix()`. If you need to support older browsers, use v3.4.

---

## Installation & Setup

### With Vite (Recommended)

```bash
npm install -D tailwindcss @tailwindcss/vite
```

```typescript
// vite.config.ts
import { defineConfig } from 'vite';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  plugins: [tailwindcss()],
});
```

### With PostCSS

```bash
npm install -D tailwindcss @tailwindcss/postcss
```

```javascript
// postcss.config.js
export default {
  plugins: {
    '@tailwindcss/postcss': {},
  },
};
```

**Note**: In v4, imports and vendor prefixing are handled automatically. You don't need `postcss-import` or `autoprefixer`.

---

## CSS Import (Breaking Change from v3)

### ❌ v3 (Old)
```css
@tailwind base;
@tailwind components;
@tailwind utilities;
```

### ✅ v4 (New)
```css
@import "tailwindcss";
```

---

## Configuration

### Theme Customization

In v4, configuration is done in CSS using `@theme`:

```css
@import "tailwindcss";

@theme {
  --color-brand: #ff9900;
  --font-sans: -apple-system, BlinkMacSystemFont, sans-serif;
}
```

### Custom Utilities

Use `@utility` directive:

```css
@utility container {
  margin-inline: auto;
  max-width: 80rem;
  padding-inline: 1rem;
}
```

---

## Key Changes from v3

### 1. Renamed Utilities

| v3 | v4 |
|---|---|
| `shadow-sm` | `shadow-xs` |
| `shadow` | `shadow-sm` |
| `blur-sm` | `blur-xs` |
| `blur` | `blur-sm` |
| `rounded-sm` | `rounded-xs` |
| `rounded` | `rounded-sm` |
| `outline-none` | `outline-hidden` |
| `ring` | `ring-3` |

### 2. Opacity Modifiers (Removed Deprecated)

Use opacity modifiers instead of separate utilities:

```html
<!-- ❌ Old -->
<div class="bg-black bg-opacity-50"></div>

<!-- ✅ New -->
<div class="bg-black/50"></div>
```

### 3. Flex Utilities

```html
<!-- ❌ Old -->
<div class="flex-shrink-0 flex-grow"></div>

<!-- ✅ New -->
<div class="shrink-0 grow"></div>
```

### 4. Text Ellipsis

```html
<!-- ❌ Old -->
<div class="overflow-ellipsis"></div>

<!-- ✅ New -->
<div class="text-ellipsis"></div>
```

---

## Best Practices

### 1. Use Vite Plugin for Best Performance

The dedicated Vite plugin provides better performance than PostCSS:

```typescript
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  plugins: [tailwindcss()],
});
```

### 2. Leverage Opacity Modifiers

Use `/` syntax for opacity instead of separate utilities:

```html
<div class="bg-blue-500/50 text-white/80 border-gray-300/20">
```

### 3. Use Modern Layout (gap over space-*)

Prefer `gap` utilities over `space-*` for better performance:

```html
<!-- ❌ Avoid -->
<div class="space-y-4">

<!-- ✅ Prefer -->
<div class="flex flex-col gap-4">
```

### 4. Custom Colors in CSS

Define custom colors in your CSS file:

```css
@theme {
  --color-brand-primary: #ff9900;
  --color-brand-hover: #ffac31;
  --color-brand-pressed: #ec7211;
}
```

Then use in HTML:

```html
<button class="bg-brand-primary hover:bg-brand-hover">
```

### 5. Glassmorphism Pattern

For glassmorphic effects, use backdrop utilities:

```html
<div class="bg-white/5 backdrop-blur-xl border border-white/10">
```

Or define as custom utility:

```css
@utility glass-card {
  background-color: rgba(255, 255, 255, 0.05);
  backdrop-filter: blur(20px);
  border: 1px solid rgba(255, 255, 255, 0.1);
}
```

---

## Migration Tool

For existing v3 projects, use the automated upgrade tool:

```bash
npx @tailwindcss/upgrade
```

**Requirements**: Node.js 20+

The tool will:
- Update dependencies
- Migrate configuration to CSS
- Update template files
- Handle most breaking changes

**Recommendation**: Run in a new branch and review the diff carefully.

---

## Common Patterns

### Button Variants

```html
<!-- Primary -->
<button class="bg-brand-primary hover:bg-brand-hover px-6 py-3 rounded-lg">

<!-- Secondary -->
<button class="bg-white/5 hover:bg-white/10 border border-white/10 px-6 py-3 rounded-lg">
```

### Card with Glass Effect

```html
<div class="bg-white/5 backdrop-blur-xl border border-white/10 rounded-lg p-6">
```

### Modal Backdrop

```html
<div class="fixed inset-0 bg-black/60 backdrop-blur-sm">
```

---

## Performance Tips

1. **Use Vite plugin** instead of PostCSS for faster builds
2. **Avoid space-* utilities** - use `gap` instead
3. **Minimize custom CSS** - leverage Tailwind utilities
4. **Use opacity modifiers** - more efficient than separate utilities

---

## Resources

- [Official Upgrade Guide](https://tailwindcss.com/docs/upgrade-guide)
- [v4 Documentation](https://tailwindcss.com/docs)
- [Migration Tool](https://github.com/tailwindlabs/tailwindcss/tree/next/packages/%40tailwindcss-upgrade)

---
**Last Updated**: 2025-11-08
