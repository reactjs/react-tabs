# React Tabs documentation

This private Astro Starlight workspace builds the [React Tabs website](https://reactcommunity.org/react-tabs/), including the documentation and editable examples.

Run these commands from the repository root.

```sh
pnpm install --frozen-lockfile
pnpm start
```

Open the server's `/react-tabs/` URL. The site imports the workspace source directly, so you can edit the library without rebuilding it first. Add pages in `website/src/content/docs/` and list them in `website/astro.config.mjs`.

## Editing the docs

- Update the [migration guide](../MIGRATION.md) at the repository root. [The migration page](src/pages/migration.astro) uses that file for its content and table of contents.
- Use Markdown for guides and API pages. Interactive MDX pages hydrate a complete tab group as one React component.
- Import one example stylesheet per [style preview](src/content/docs/styling/). The custom CSS guide deliberately imports none.
- The [editable examples](src/content/docs/examples/) share [LiveExample](src/components/LiveExample.jsx). Import JSX from `src/examples/` with `?raw` to pass the source to the editor. [Avengers](src/components/Avengers.jsx) also supplies its team data and local image URLs.

## Checking the build

To check the static site and its Pagefind search index, run

```sh
pnpm --filter react-tabs-website build
pnpm --filter react-tabs-website preview
```

The [website workflow](../.github/workflows/website.yml) checks the build on pull requests. On pushes to `main` it publishes `website/dist/` to the `gh-pages` branch. Keep `public/.nojekyll` so GitHub Pages serves Astro's `_astro/` assets.
