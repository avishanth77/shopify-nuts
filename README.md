# FreshDryfruit — Mobile-First + Desktop Responsive Shopify OS 2.0 Theme

Built 100% natively for Shopify (Liquid, HTML, CSS, vanilla JS, JSON templates).

## Responsive Behavior
- **Mobile (< 640px)**: App-style top header + full-width predictive search bar, green INFO offer pill, rounded sale slider, horizontal visual category tiles, 2-column product grid (with FREE DELIVERY badge, automatic % OFF calculation from Compare-at Price, green star rating pill, and full-width `ADD TO CART +` button), and fixed bottom app navigation (`Home`, `Products`, `Cart`, `Support`).
- **Tablet (640px–1023px)**: 3-column product grid and enlarged category cards.
- **Big Screen / Desktop (1024px+)**: Single-row sticky desktop header with inline predictive search and top navigation (bottom mobile tab bar automatically hides), centered 1280px container, full-width hero banner, centered category strip, and 4-column product grid.

## Upload to Shopify
1. **Shopify Admin**: Online Store → Themes → Add theme → Upload zip file (`dryfruit-store-shopify-theme.zip`).
2. **Shopify CLI**: Unzip and run `shopify theme dev --store your-store.myshopify.com` or `shopify theme push --unpublished`.
3. In **Theme Editor**, upload your square logo, hero sale banner images, and bind each category block (`Dryfruit Combo`, `Almonds`, `Cashew Nuts`, `Walnuts`) to your Shopify collections. Set **Compare-at price** on products to automatically display the red `% OFF` pill badge.
