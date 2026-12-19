# Putting DreamPath online for user testing (Supabase + Vercel)

Follow these steps once, in order. Use only dummy data.

## 1. Create the Supabase project

1. Sign in at supabase.com and create a project (the Singapore region is closest to Malaysia).
2. Open **SQL Editor** and run, in this order, each file's full contents once:
   1. `supabase/migrations/001_init.sql`
   2. `supabase/migrations/002_career_catalog_2026.sql`
   3. `supabase/migrations/003_form_1_to_5.sql`

   A database that already ran `001_init.sql` needs only the later files it has not run.

3. Open **Authentication → Sign In / Providers → Email** and turn **Confirm email** off. The app
   signs a new student in immediately; with confirmation on, registration shows an error instead.
   Testing uses made-up email addresses that cannot receive mail.

## 2. Set the keys on your computer

Copy `.env.example` to `.env.local` (git ignores it) and fill in:

| Variable                        | Where to find it                                         |
| ------------------------------- | -------------------------------------------------------- |
| `NEXT_PUBLIC_SUPABASE_URL`      | Project Settings → API (Project URL)                     |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Project Settings → API keys (anon / publishable key)     |
| `SUPABASE_SERVICE_ROLE_KEY`     | Project Settings → API keys (service role key)           |
| `ADMIN_PASSWORD`                | Make up your own, at least 16 characters. Opens `/admin` |
| `NEXT_PUBLIC_DEMO_EMAIL`        | Keep `demo.student@dreampath.example`                    |
| `NEXT_PUBLIC_DEMO_PASSWORD`     | Choose a new password **before the first seed**          |
| `NEXT_PUBLIC_DEV_SHORTCUTS`     | `false`                                                  |

- The **service role key** bypasses all database protection. Never put it in a `NEXT_PUBLIC_`
  variable, in git, or in a message.
- Anything starting `NEXT_PUBLIC_` is visible to anyone who opens the site. The demo password is
  therefore public: use it only for dummy accounts, and nowhere else.
- All seeded accounts share that password. The seed script does not change the password of an
  account that already exists.

## 3. Create the dummy accounts

```powershell
npm run seed
```

This creates the Demo Student, `tester.form1`, `tester.form2`, `tester.form3` and the sample
leaderboard players. Running it again resets their progress to the starting values, which is how you
reset between sessions.

## 4. Check on your computer

```powershell
npm run build
```

```powershell
npm start
```

Open `http://localhost:3000` and check:

- [ ] Sign in as `tester.form1@dreampath.example` works.
- [ ] A lesson's XP is still there after signing out and signing in again.
- [ ] The leaderboard shows the sample players.
- [ ] Creating an account with a made-up email works, then **Delete My Account** removes it
      (check Authentication → Users).
- [ ] A wrong password is refused when deleting.

## 5. Deploy to Vercel

1. At vercel.com choose **Add New → Project** and import the GitHub repository.
2. Add the seven variables from step 2 under **Environment Variables** before the first build.
3. Deploy the branch you tested. `NEXT_PUBLIC_` values are fixed at build time, so redeploy after
   changing one.
4. Repeat the checks from step 4 on the live address, on a phone and on a laptop.

## Between participants

1. On the test device, open **Settings → Sign Out**.
2. Give the next student an unused account from P01 to P22.
3. To reuse one of those accounts, open `/admin` on the site, enter the admin password and choose
   **Reset**. This deletes its progress for good, so save real results first.
4. `npm run seed` resets only the demo accounts, not P01 to P22.

## After testing

- Delete any accounts created during sessions (Authentication → Users).
- Pause or delete the Supabase project and remove the Vercel deployment if the study is over.
