# SpecBench

A hardware specification explorer and comparison tool for network switches, laptops, electric vehicles, servers and firewalls.

> All built-in products, specifications and prices are **demonstration data**, not manufacturer information.

## Features

- Search, filter and sort products, with favorites and recently viewed
- Compare 2–5 products from the same category
- Difference and best-value highlighting, plus a weighted score
- Save and duplicate comparisons
- Export comparisons to CSV or Excel
- Add your own products with category-specific fields
- Product pages, manufacturer directory and dashboard charts
- Light and dark mode, and Ctrl/Cmd + K search
- Mobile layout with a bottom tab bar

## Tech stack

React, TypeScript, Vite, Tailwind CSS, shadcn-style components, React Router, Zustand, Recharts, TanStack Table, Lucide and SheetJS.

## Getting started

Requires Node.js 20 or newer.

```bash
npm install
npm run dev       # start the development server
npm run build     # type-check and build into dist/
npm run preview   # preview the production build
```

## Project structure

```
src/
  components/ui/   Button and Card
  pages/           Overview, Compare, Product, AddProduct
  App.tsx          Layout, explorer, saved comparisons, brands
  data.ts          Categories, specification fields, demo products
  store.ts         Saved state (Zustand)
  lib.ts           Formatting, scoring, exports
```

## Adding a category

Add its id to `CategoryId` and its specification fields to `categories` in `src/data.ts`, add an icon in `src/pages/Product.tsx`, and add at least one sample product so the form knows which fields are text.

## Limitations

- Data is stored in the browser's localStorage, so it isn't shared between users or devices.
- There is no backend or authentication yet.
- Added products can be deleted but not edited.
- Product images are placeholder icons.

## Roadmap

- Supabase database and authentication
- Product editing and image uploads
- Formatted PDF reports and shareable comparison links
