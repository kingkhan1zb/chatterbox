# ChatterBox

[![Next.js](https://img.shields.io/badge/Next.js-16-000000?logo=next.js)](https://nextjs.org)
[![Supabase](https://img.shields.io/badge/Supabase-ready-3ECF8E?logo=supabase)](https://supabase.com)
[![Expo](https://img.shields.io/badge/Expo-mobile-000020?logo=expo)](https://expo.dev)
[![TypeScript](https://img.shields.io/badge/TypeScript-strict-3178C6?logo=typescript)](https://www.typescriptlang.org)
[![CI](https://github.com/kingkhan1zb/chatterbox/actions/workflows/ci.yml/badge.svg)](https://github.com/kingkhan1zb/chatterbox/actions/workflows/ci.yml)

**Live:** https://chatterbox-xi-two.vercel.app
**Repo:** https://github.com/kingkhan1zb/chatterbox

A social feed and realtime chat app for web and mobile - posts, follows, notifications, typing indicators, read receipts and presence.

## Highlights

- Feed with text/image posts, gradient art, likes, comments, reposts, delete own, optimistic like with heart burst
- Ranking that boosts engagement and followed authors, deduping reposts
- Follow system, follower counts, "Following" feed filter
- Realtime chat: 1:1 conversations, message list, typing indicator, unread counts, read receipts, online presence (BroadcastChannel across tabs)
- Notifications for likes, comments, follows and messages, unread badges
- Explore: search people and posts
- Moderation: report post, block user, profanity filter that masks words
- Settings: edit profile, private account toggle, theme, typed-confirmation delete
- Lightbox for images, blur-up loading, staggered lists, avatars and presence dots
- Demo Mode: seeded users, posts, conversations and notifications - works with zero secrets
- Supabase Postgres schema with documented RLS policies (Drizzle)
- Mobile Expo app (`mobile/`) reusing the same Supabase backend with realtime message subscription
- English + Urdu RTL, dark + light, reduced motion, toasts, skeletons
- Vitest unit tests for ranking, moderation, privacy, unread counts; Playwright e2e (post → like → comment → chat) and 1440×900 / 390×844 screenshots; GitHub Actions CI

## Screenshots (web)

| Desktop (1440×900) | Mobile (390×844) |
|---|---|
| ![Feed desktop](shots/feed-desktop.png) | ![Feed mobile](shots/feed-mobile.png) |
| ![Profile desktop](shots/profile-desktop.png) | ![Profile mobile](shots/profile-mobile.png) |
| ![Messages desktop](shots/messages-desktop.png) | ![Messages mobile](shots/messages-mobile.png) |
| ![Explore desktop](shots/explore-desktop.png) | ![Explore mobile](shots/explore-mobile.png) |

## Architecture

```
Web (Next.js App Router)                  Mobile (Expo Router)
  ├── feed · explore · notifications       ├── feed tab
  ├── messages (realtime)                  ├── messages tab (Supabase Realtime)
  ├── profile · settings                  └── profile tab
  └── demo store (localStorage + BroadcastChannel)
              │
              ▼
   Supabase Postgres + Realtime + Storage   (schema in src/lib/db/schema.ts)
```

### RLS policies (documented in the schema)

- `profiles`: anyone can select; only the owner can update.
- `posts`: public unless the author blocked you or is private; insert/update/delete as the author.
- `likes`, `comments`, `follows`: insert as yourself, delete your own.
- `conversations`, `conversation_members`, `messages`: only members of a conversation.
- `notifications`: read/update only your own.
- `blocks`: enforced server-side in queries.

## Run locally

```bash
pnpm install
pnpm dev
# http://localhost:3000
```

Demo account: click **Continue with demo account** on `/login` (`demo@chatterbox.dev`).

### Mobile app

```bash
cd mobile
pnpm install
EXPO_PUBLIC_SUPABASE_URL=... EXPO_PUBLIC_SUPABASE_ANON_KEY=... pnpm start
```

Without Supabase env vars the mobile app runs on demo data.

### Supabase setup

```bash
pnpm db:generate        # Drizzle migration
# apply drizzle/*.sql in the Supabase SQL editor, then add the RLS policies above
```

No secrets are committed; see `.env.example`.

## Quality checks

```bash
pnpm lint && pnpm typecheck && pnpm test && pnpm build
pnpm exec playwright test   # needs `pnpm exec playwright install chromium`
pnpm shots
```
