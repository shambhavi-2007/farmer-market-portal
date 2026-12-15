# Harvest — Local Farmers Market

A responsive, public demo marketplace connecting nearby growers and shoppers.

## Try the demo

Open the site and browse sample listings. Search by produce or farm, filter by category, add items to the basket, and adjust quantities. The basket is stored in your browser. Checkout is intentionally a demo action; it does not take payment or place a real order.

## Sign-in

The repository also includes a Supabase email/password sign-in flow in `auth.html`. Sign-in remains disabled until a Supabase project is connected. Follow [AUTH_SETUP.md](AUTH_SETUP.md) to configure it. Never put a Supabase secret or service-role key in a public browser app.

## Publish

GitHub Actions deploys this repository to GitHub Pages. Enable **Settings → Pages → Build and deployment → GitHub Actions** once, then each push to `main` publishes the site.
