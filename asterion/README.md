# Asterion Intelligence

Corporate site for Asterion Intelligence. Next.js 16, React 19. No client-side libraries beyond React.

## Commands

```bash
cd asterion
npm install
npm run dev          # http://localhost:3002
npm run typecheck
npm run lint
npm run build
npm run embed        # static build into ../website/public/asterion
```

## Served under the Kairos URL

`npm run embed` builds a static copy with basePath `/asterion` and writes it to `website/public/asterion`; Kairospedia serves it at `<kairos url>/asterion` (rewrites in `website/next.config.ts`) and links it from the menu. Re-run `npm run embed` after changing Asterion and commit the output.
