# src

The SvelteKit application. Routes in `routes/` are thin: each one loads its slice from `lib/server/data.ts` and renders a page component from `lib/pages/`, shared by both languages. See [.docs/architecture.md](../.docs/architecture.md).
