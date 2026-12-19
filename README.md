# GTNH Calculator

This is a fork of [ShadowTheAge's GTNH Calculator](https://github.com/ShadowTheAge/gtnh) for testing local changes, with AI assistance used for coding.

A calculator for GregTech: New Horizons recipes and production chains.
Large parts of this project were written using AI assistance, so code style and quality are all over the place.

[View the calculator online](https://andremiller.github.io/gtnh-calc/).

## Changes since fork

- Updated the data export for **GTNH 2.9.3**. See the [validation record](docs/export-validation-2.9.3.md).

- **Add Product** starts with the page name as the search query when the page has no products.

- Use **Auto Order** beside **Add Group** to arrange a recipe list from finished products at the top to raw inputs at the bottom.

- Use **Duplicate** beside **Download** to save and open a copy of the current page.

- Check **Batch complete** on each recipe row as you finish crafting.

- Added a per-page **Average Power / Max Power** toggle below **Whole recipes only**.
  
- Keep the New Page controls visible while scrolling through saved pages.

- Filter saved pages by name or recipe output, including intermediates and byproducts, as you type.

- Item tooltips show an icon beside the name, include the hovered icon’s quantity, and show a stack breakdown for items or a fluid cell breakdown for fluids (configurable via the **Fluid cell for tooltips** setting).

- Added quoted exact-phrase search, from [upstream PR #135](https://github.com/ShadowTheAge/gtnh/pull/135) by [Bmandk](https://github.com/Bmandk).

- Keep zero-quantity products visible in the product list, from [upstream PR #134](https://github.com/ShadowTheAge/gtnh/pull/134) by [Bmandk](https://github.com/Bmandk).

- Added middle-click to add an item directly to products from recipe groups, from [upstream PR #133](https://github.com/ShadowTheAge/gtnh/pull/133) by [Bmandk](https://github.com/Bmandk).

- Versioned datasets are now tracked in the same repo under `/data`; the UI version label follows the active dataset.

- Added a [client-side export mod](gtnh-calc-export-mod/README.md) for GTNH 2.9.0 that writes calculator recipe data and a WebP icon atlas directly from the game, with optional previous-export compatibility. Compatibility adapters reference [NESQL Exporter contributors](https://github.com/ShadowTheAge/nesql-exporter).

- Merged [upstream PR #132](https://github.com/ShadowTheAge/gtnh/pull/132) by [Bmandk](https://github.com/Bmandk): adds a “Whole recipes only” setting to prevent fractional crafts, preserving the original commit and authorship.

## Development

To run this project locally:

1. Clone the repository
2. Install dependencies:
```bash
npm install
```
3. Start the development server:
```bash
npm start
```

## Deployment

Tests, builds, and GitHub Pages deployment run only when manually triggered; pushes do not start the workflow.

1. In the repository's **Settings → Pages**, set **Source** to **GitHub Actions** (one-time setup).
2. Open [Actions → Deploy to GitHub Pages](https://github.com/andremiller/gtnh-calc/actions/workflows/deploy.yml).
3. Click **Run workflow**, select `main`, and confirm **Run workflow**.

The workflow runs tests and builds the app before publishing. Deployment requires both to succeed. The published site URL is available in the workflow's deployment output.

## License

Original repository code is under the MIT License - see [LICENSE](LICENSE). Adapted client-export compatibility files identify their LGPL-3.0 license in source headers; see the [mod licensing notes](gtnh-calc-export-mod/README.md#source-and-licensing) and bundled third-party notices.

However, the project contains some assets from Minecraft (Mojang trademark and copyright), the GTNH development team, and respective mod authors. These assets are used under fair use.

Font used: [F77 Minecraft by 123467](https://www.fontspace.com/f77-minecraft-font-f30628)
