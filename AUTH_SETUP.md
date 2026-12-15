# Authentication setup

This repo now has a browser-side email/password flow built with Supabase Auth. It supports account creation, email confirmation, sign-in, password reset, password update, session restore, and sign-out.

## 1. Create a Supabase project

Create a project in the Supabase dashboard. In **Project Settings → API Keys**, copy the project URL and the **publishable** key (the key starts with `sb_publishable_`). Do not use a secret key or legacy service-role key in this public static site.

Edit [supabase-config.js](supabase-config.js) and replace both placeholders. The URL and publishable key are public client configuration; access to any future database tables must be restricted with Row Level Security policies.

## 2. Configure email redirects

In **Authentication → URL Configuration**:

- Set the Site URL to the deployed website URL.
- Add the deployed website URL as an allowed redirect URL.
- Email confirmation and password recovery both return to `/auth.html`.

For local testing, add the exact local URL you use (for example `http://localhost:8000/auth.html`) to the allowed redirect URLs. Supabase's email sending is rate-limited for trial use; configure SMTP before production use.

## 3. Publish

Commit the configuration change to `main`. The GitHub Pages workflow publishes the static files after Pages is configured to use **GitHub Actions** in repository Settings → Pages.

## What this protects

Supabase verifies passwords and issues the authenticated session. The browser client persists the session on the user's device and sends its access token to Supabase on authenticated requests. Passwords are not stored in this repository or local browser code.

This repository still has no marketplace API, database schema, or protected business data. A successful sign-in therefore identifies the user, but does not yet control access to marketplace resources. When data is added, create Row Level Security policies for every table and check authorization on the server for any privileged operation. Do not use user-editable profile metadata as an authorization rule.

## Source

The flow uses Supabase's documented `signUp`, `signInWithPassword`, `resetPasswordForEmail`, `updateUser`, and `signOut` APIs. See [Password-based Auth](https://supabase.com/docs/guides/auth/passwords) and [API key guidance](https://supabase.com/docs/guides/getting-started/migrating-to-new-api-keys).
