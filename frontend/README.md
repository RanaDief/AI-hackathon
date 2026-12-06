# Frontend — React UI template

React 19 + TypeScript + Vite + Tailwind CSS v4 + React Router.

```bash
npm install
npm run dev        # http://localhost:5173 (proxies /api to the backend)
npm test           # Vitest + Testing Library
npm run lint       # ESLint
npm run typecheck  # TypeScript
npm run build      # production bundle in dist/
```

## Structure

```
src/
├── components/
│   ├── ui/          # Design-system primitives: Button, Card, Input, Modal, Badge, ...
│   ├── layout/      # AppLayout, Sidebar, Topbar
│   └── chat/        # Chat-specific components
├── pages/           # One file per route: <Name>Page.tsx
├── hooks/           # useChatStream, useAsync, useTheme
├── services/        # Typed API calls per backend resource
├── lib/             # apiClient (fetch wrapper), sseClient (streaming), cn()
├── config/          # env and sidebar navigation
├── contexts/ providers/  # React context (theme)
├── types/api.ts     # Types mirroring the backend schemas
├── routes.tsx       # Route table
└── index.css        # Tailwind + design tokens (light/dark)
```

## Adding a page

1. Create `src/pages/MyFeaturePage.tsx` (start with `<PageHeader>` and `<Card>`).
2. Add the route in `src/routes.tsx`.
3. Add the sidebar entry in `src/config/navigation.ts`.

## Calling the backend

Add a function to a service in `src/services/` using `apiClient.get/post`, and add its types to `src/types/api.ts`. For streaming endpoints use `streamSse()`.

## Theming

Brand colours live in `src/index.css` (`--app-primary`, etc.) for both light and dark mode. Visit `/components` to see every UI primitive.
