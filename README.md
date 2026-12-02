# Hrmnx Shop

Hrmnx Shop is the official multi-artist storefront for Hrmnx Entertainment.

## Storefront

- Homepage with artist catalog, featured Shop Ads, search, and new arrivals.
- Artist-specific shop pages at `artist.html?artist=<slug>`.
- Product detail pages at `product.html?product=<slug>`.
- A checkout route and bag summary at `checkout.html`.
- Artist and product catalogs are read from the shared Hrmnx Supabase database (`artists` and `shop_products`).
- Homepage promotional banners are read from the dedicated `shop_ads` table, managed from Nemawashi App Builder → Shop Ads.

## Checkout integration status

The product, bag, and checkout interfaces are present, but live checkout is deliberately disabled. The current catalog records have no prices and are marked unavailable. Publicly available elasticStage material describes its own storefront and made-to-order fulfilment, but no public external order-creation API specification has been confirmed for this account. Do not invent endpoints or place test/real orders.

Before enabling purchases, obtain the account-specific API documentation and written confirmation of order creation, product/variant identifiers, payment responsibilities, shipping/tax rules, webhooks, refunds, and sandbox access. Keep all provider credentials in a trusted server-side environment (for example, Supabase Edge Functions), never in browser code. Hrmnx Shop should remain the customer-facing storefront, with accurate seller/fulfilment and shipping information in its policies.

## Security

- The browser uses only the Supabase publishable key.
- Public catalog reads are protected by existing RLS policies.
- Shop Ads have their own RLS-protected table. Only active ads within their schedule are public.
- Ad management is restricted to Nemawashi administrators through employee roles.
- Never expose service-role keys, payment credentials, or fulfilment API tokens in this repository.

## Development

Deploy this repository to the configured `shop.hrmnx.site` GitHub Pages site.
