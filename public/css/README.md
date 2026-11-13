# 🎨 AI TravelMate - CSS Architecture

## 📐 Cấu trúc thư mục (ITCSS Architecture)

```
css/
├── main.css                    # 🎯 Master import file - CHỈ IMPORT FILE NÀY
│
├── 01-settings/                # ⚙️  Variables & Design Tokens
│   └── tokens.css             # Colors, spacing, typography, shadows, gradients
│
├── 03-generic/                 # 🔧 CSS Reset & Normalize
│   └── reset.css              # Browser reset + base HTML elements
│
├── 05-objects/                 # 📦 Layout Patterns
│   └── layout.css             # Container, grid, flex, header, footer, sections
│
├── 06-components/              # 🧩 UI Components (Reusable)
│   ├── buttons.css            # All button styles & variants
│   ├── cards.css              # Card components (destination, trip, community)
│   ├── forms.css              # Input, textarea, select, checkbox, radio
│   ├── badges.css             # Badge, tag, chip components
│   ├── modals.css             # Modal, dialog overlays
│   ├── navigation.css         # Tabs, stepper, breadcrumbs
│   ├── feedback.css           # Toast, alerts, empty states, error messages
│   ├── progress.css           # Progress bars, spinners, skeleton loaders
│   ├── media.css              # Avatar, images, maps, rating stars
│   └── interactive.css        # Dropdown, tooltip, drawer, search bar
│
├── 07-pages/                   # 📄 Page-specific Styles
│   ├── home.css               # Homepage hero, features, CTA
│   ├── explore.css            # Destinations browse, filters, modals
│   ├── planner.css            # AI trip planner multi-step form
│   ├── trip.css               # Trip detail, itinerary, budget, map
│   ├── community.css          # Community posts, social features
│   ├── auth.css               # Login, register pages
│   └── admin.css              # Admin dashboard
│
└── 08-utilities/               # 🛠️  Utility Classes & Helpers
    ├── animations.css         # Keyframes, transitions, scroll reveals
    ├── states.css             # Loading, empty, error, success states
    └── helpers.css            # Spacing, colors, text utilities
```

---

## 🎯 Cách sử dụng

### Import trong HTML

```html
<!-- ✅ ĐÚNG: Chỉ import main.css -->
<link rel="stylesheet" href="/css/main.css">

<!-- ❌ SAI: Không import từng file riêng lẻ -->
<link rel="stylesheet" href="/css/tokens.css">
<link rel="stylesheet" href="/css/components.css">
```

### Thứ tự Specificity

CSS được tổ chức theo thứ tự **tăng dần độ cụ thể**:

```
Settings    (lowest specificity)
   ↓
Generic
   ↓
Elements
   ↓
Objects
   ↓
Components
   ↓
Pages
   ↓
Utilities   (highest specificity)
```

---

## 🎨 Design System

### Colors (Ocean/Sunset/Nature Theme)

```css
/* Primary - Ocean Teal */
--color-primary: #0891b2

/* Accent - Sunset Orange */
--color-accent: #f97316

/* Tertiary - Nature Green */
--color-tertiary: #10b981

/* Gradients */
--gradient-ocean: linear-gradient(135deg, #0891b2 0%, #06b6d4 100%)
--gradient-sunset: linear-gradient(135deg, #f97316 0%, #fb923c 100%)
```

### Spacing Scale

```css
--space-1: 0.25rem   /* 4px */
--space-2: 0.5rem    /* 8px */
--space-3: 0.75rem   /* 12px */
--space-4: 1rem      /* 16px */
--space-6: 1.5rem    /* 24px */
--space-8: 2rem      /* 32px */
--space-12: 3rem     /* 48px */
```

### Typography

```css
/* Font Family */
--font-family: 'Be Vietnam Pro', sans-serif

/* Font Sizes */
--font-size-xs: 0.75rem    /* 12px */
--font-size-sm: 0.875rem   /* 14px */
--font-size-base: 1rem     /* 16px */
--font-size-lg: 1.125rem   /* 18px */
--font-size-xl: 1.25rem    /* 20px */
--font-size-2xl: 1.5rem    /* 24px */
--font-size-3xl: 1.875rem  /* 30px */
--font-size-4xl: 2.25rem   /* 36px */

/* Font Weights */
--font-weight-normal: 400
--font-weight-medium: 500
--font-weight-semibold: 600
--font-weight-bold: 700
```

---

## 🧩 Component Naming Convention

### BEM-inspired (Block Element Modifier)

```css
/* Block */
.card { }

/* Element */
.card-header { }
.card-body { }
.card-footer { }

/* Modifier */
.card--featured { }
.card--compact { }

/* State */
.card.is-loading { }
.card.is-active { }
```

### Prefixes

- `.btn-*` → Buttons
- `.card-*` → Cards
- `.form-*` → Forms
- `.modal-*` → Modals
- `.nav-*` → Navigation
- `.site-*` → Layout (header, footer)

---

## 📱 Responsive Breakpoints

```css
/* Mobile First Approach */

/* Small devices (phones) */
@media (max-width: 480px) { }

/* Medium devices (tablets) */
@media (max-width: 768px) { }

/* Large devices (desktops) */
@media (max-width: 1024px) { }

/* Extra large devices */
@media (max-width: 1280px) { }
```

---

## ✨ Animation Guidelines

### Performance Best Practices

```css
/* ✅ GOOD: Animate transform & opacity */
.card {
  transition: transform 0.3s ease, opacity 0.3s ease;
}

/* ❌ BAD: Animate width, height, top, left */
.card {
  transition: width 0.3s ease; /* Causes reflow */
}
```

### Respect User Preferences

```css
@media (prefers-reduced-motion: reduce) {
  * {
    animation: none !important;
    transition: none !important;
  }
}
```

---

## 🔧 Maintenance Guidelines

### Adding New Components

1. **Tạo file mới** trong `06-components/`
2. **Import** trong `main.css`
3. **Document** trong README này
4. **Test** responsive trên mobile/tablet/desktop

### Modifying Existing Styles

1. **Tìm đúng file** theo cấu trúc ITCSS
2. **Không override** bằng `!important` (trừ utilities)
3. **Test** không break existing pages
4. **Commit** với message rõ ràng

### Code Review Checklist

- [ ] Có sử dụng design tokens (không hard-code colors/spacing)
- [ ] Có responsive cho mobile/tablet
- [ ] Có dark mode support (nếu cần)
- [ ] Có accessibility (focus states, ARIA)
- [ ] Có animation performance (transform/opacity only)
- [ ] Có prefers-reduced-motion support
- [ ] Code clean, không duplicate

---

## 🎓 Best Practices

### 1. Use Design Tokens

```css
/* ✅ GOOD */
.button {
  color: var(--color-primary);
  padding: var(--space-4);
}

/* ❌ BAD */
.button {
  color: #0891b2;
  padding: 16px;
}
```

### 2. Mobile First

```css
/* ✅ GOOD: Mobile first */
.container {
  padding: var(--space-4);
}

@media (min-width: 768px) {
  .container {
    padding: var(--space-8);
  }
}

/* ❌ BAD: Desktop first */
.container {
  padding: var(--space-8);
}

@media (max-width: 768px) {
  .container {
    padding: var(--space-4);
  }
}
```

### 3. Reusable Components

```css
/* ✅ GOOD: Generic, reusable */
.card {
  background: white;
  border-radius: 12px;
  padding: 24px;
}

/* ❌ BAD: Too specific */
.homepage-destination-card-for-tokyo {
  background: white;
  border-radius: 12px;
  padding: 24px;
}
```

### 4. Consistent Naming

```css
/* ✅ GOOD: Clear, predictable */
.btn-primary
.btn-secondary
.btn-ghost

/* ❌ BAD: Inconsistent */
.button-main
.secondary-btn
.ghostButton
```

---

## 📚 Resources

- [ITCSS Architecture](https://www.xfive.co/blog/itcss-scalable-maintainable-css-architecture/)
- [BEM Naming Convention](http://getbem.com/)
- [CSS Guidelines](https://cssguidelin.es/)
- [MDN CSS Reference](https://developer.mozilla.org/en-US/docs/Web/CSS)

---

## 👥 Contributors

Maintained by AI TravelMate Team

Last updated: 2026-11-12
