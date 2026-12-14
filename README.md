# FairWork (trades-app)

Know the price before you let anyone in. Next.js app in `web/`.

## Demo mode (no backend)

The app runs without Supabase. Everything reads from sample data in
`web/lib/demo/seed.ts` through a fake Supabase client in `web/lib/demo/client.ts`.

- Log in with **homeowner@demo.com** or **pro@demo.com**, any password. Sign-up works too.
- Changes (quotes, messages, rate cards, new accounts) are saved in the visitor's
  browser (localStorage), so each visitor gets their own sandbox. Clear site data to reset.
- Uploaded photos only last until the tab is closed.
- Sample photos are placeholders in `web/public/demo/`.

```
cd web
npm install
npm run dev
```

To go back to a real database, point `web/lib/supabase/client.ts` and
`web/lib/demo/server.ts` back at Supabase. The home, going-rates and profile pages
were moved to `web/views/` so they render in the browser and see the visitor's data.
