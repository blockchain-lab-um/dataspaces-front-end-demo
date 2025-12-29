# Dataspaces Front-End Demo - Next.js

This is the Next.js version of the Dataspaces Front-End Demo, migrated from React/Vite to Next.js App Router with shadcn/ui components.

## Migration Details

- **Framework**: Migrated from React/Vite to Next.js 16 with App Router
- **UI Library**: Replaced PrimeReact with shadcn/ui components
- **Icons**: Replaced PrimeIcons with Lucide React icons
- **Package Manager**: Using pnpm
- **Linting/Formatting**: Using BiomeJS instead of ESLint
- **Styling**: TailwindCSS (required for shadcn/ui)

## Getting Started

### Prerequisites

- Node.js 18+ 
- pnpm installed globally (`npm install -g pnpm`)

### Installation

```bash
pnpm install
```

### Environment Variables

Create a `.env.local` file in the root of `nextjs-app/` directory with the following variables:

```env
# Control Plane Base URL (for management API)
# Without '/' at the end
NEXT_PUBLIC_CONTROLPLANE_BASE_URL=http://127.0.0.1:9193

# Optional: Separate Base URL for Catalog API (if different port)
# If not set, will use NEXT_PUBLIC_CONTROLPLANE_BASE_URL
# Uncomment and set if catalog uses a different port (e.g., 8181)
# NEXT_PUBLIC_CONTROLPLANE_CATALOG_BASE_URL=http://127.0.0.1:8181

# Management API Path
# Without '/' at the end
NEXT_PUBLIC_CONTROLPLANE_MANAGEMENT_PATH=/api/management

# Catalog API Path
# Without '/' at the end
# Note: The route handler will append /v1alpha/catalog to this path when proxying to backend
NEXT_PUBLIC_CONTROLPLANE_CATALOG_PATH=/api/catalog

# API Authentication Header Name
# Default: x-api-key
NEXT_PUBLIC_API_AUTH_HEADER=x-api-key

# API Authentication Header Value
# Required - set your API key here
NEXT_PUBLIC_API_AUTH_HEADER_VALUE=your-api-key-here

# Provider Mode
# Optional: true or false (default: false)
NEXT_PUBLIC_IS_PROVIDER=true
```

**Note**: 
- All environment variables must be prefixed with `NEXT_PUBLIC_` to be accessible in the browser.
- Values should not have trailing slashes (`/`).
- If your catalog API uses a different port than the management API, uncomment and set `NEXT_PUBLIC_CONTROLPLANE_CATALOG_BASE_URL`.

### Development

```bash
pnpm dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

### Build

```bash
pnpm build
```

### Start Production Server

```bash
pnpm start
```

### Linting and Formatting

```bash
# Check for linting errors
pnpm lint

# Format code
pnpm format
```

## Project Structure

```
nextjs-app/
├── app/                          # Next.js App Router pages
│   ├── layout.tsx               # Root layout with Navbar and Toaster
│   ├── page.tsx                 # Home page
│   ├── not-found.tsx            # 404 page
│   ├── management/
│   │   ├── policies/page.tsx    # Policies page
│   │   └── assets/page.tsx      # Assets page
│   ├── dataspace-catalog/page.tsx
│   └── contract-negotiations/page.tsx
├── src/
│   ├── components/              # React components
│   │   ├── Navbar/
│   │   ├── AssetsPage/
│   │   ├── CatalogPage/
│   │   ├── PoliciesPage/
│   │   ├── ContractNegotiationsPage/
│   │   └── ModalButton/
│   └── modules/
│       └── api/                 # API modules
├── components/
│   └── ui/                      # shadcn/ui components
└── lib/
    └── utils.ts                 # Utility functions
```

## Component Migration

### PrimeReact → shadcn/ui Mapping

- `Menubar` → Custom navigation with shadcn `Button` components
- `DataTable` → shadcn `Table` component
- `Column` → `TableHead` and `TableCell` components
- `Button` → shadcn `Button`
- `Dialog` → shadcn `Dialog`
- `InputText` → shadcn `Input`
- `Dropdown` → shadcn `Select`
- `Toast` → `sonner` toast library
- `ConfirmDialog` → shadcn `AlertDialog`

### Icon Migration

All PrimeIcons have been replaced with Lucide React icons:
- `pi pi-plus` → `Plus`
- `pi pi-download` → `Download`
- `pi pi-spin pi-spinner` → `Loader2` (with `animate-spin` class)
- `pi pi-copy` → `Copy`
- `pi pi-file-export` → `FileDown`
- `pi pi-file-check` → `FileCheck`
- `pi pi-hammer` → `Hammer`
- `pi pi-exclamation-circle` → `AlertCircle`
- `pi pi-file-edit` → `FileEdit`
- `pi pi-book` → `Book`

## Key Features

- **Server Components**: Next.js App Router allows for server-side rendering where appropriate
- **Client Components**: Components using hooks/state are marked with `"use client"` directive
- **Type Safety**: Full TypeScript support
- **Modern UI**: shadcn/ui components with TailwindCSS styling
- **Accessibility**: shadcn/ui components are built on Radix UI primitives for accessibility

## Differences from Original Vite App

1. **Routing**: Uses Next.js App Router file-based routing instead of React Router
2. **Environment Variables**: Uses `process.env.NEXT_PUBLIC_*` instead of `import.meta.env.VITE_*`
3. **Styling**: All styling uses TailwindCSS classes instead of inline styles
4. **Icons**: Uses Lucide React icon components instead of CSS icon classes
5. **Toast Notifications**: Uses `sonner` library instead of PrimeReact Toast
