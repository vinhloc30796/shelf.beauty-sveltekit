# create-svelte

Everything you need to build a Svelte project, powered by [`create-svelte`](https://github.com/sveltejs/kit/tree/main/packages/create-svelte).

## Creating a project

If you're seeing this, you've probably already done this step. Congrats!

```bash
# create a new project in the current directory
npm create svelte@latest

# create a new project in shelf-beauty
npm create svelte@latest shelf-beauty
```

## Developing

Once you've created a project and installed dependencies with `npm install` (or `pnpm install` or `yarn`), start a development server:

```bash
npm run dev

# or start the server and open the app in a new browser tab
npm run dev -- --open
```

## Closure notice

Shelf Beauty Studio closed indefinitely; its last day open was November 30, 2026. The site is now a read-only archive:

- Every page shows a bilingual closure banner from `src/routes/+layout.svelte`. The banner includes a disclaimer that any new business at the former address is not affiliated with Shelf.
- The `/vi` and `/en` homepages are thank-you notices with no booking, hours, or promotions.
- `/[lang]/services` is kept as the past service menu, with no booking action or offer JSON-LD.
- `/[lang]/reviews` is unchanged.
- `/contact`, `/[lang]/contact`, `/directions`, and `/fbmessage` temporarily redirect (307) to the closure notice.

## Building

To create a production version of your app:

```bash
npm run build
```

You can preview the production build with `npm run preview`.

> To deploy your app, you may need to install an [adapter](https://kit.svelte.dev/docs/adapters) for your target environment.
