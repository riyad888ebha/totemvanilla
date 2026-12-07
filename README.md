# ShoreSMP Streamer Awards

A voting site for the ShoreSMP Streamer Awards. Visitors pick one nominee per category, one ballot per Discord name, and you follow the results live in a private admin dashboard.

## What is in the box

- `index.html` is the landing page with the live countdown and the category list.
- `vote/` is the full screen ballot. Each category is one slide with live 3D busts of the nominees.
- `admin/` is the admin dashboard. Sign in with an email and password.
- `supabase/schema.sql` creates every table, rule and security policy in your Supabase project.
- `config.js` holds the two public values the site needs.
- `.env.example` lists the values you keep private on your own machine.
- `bust/` is the source of the 3D busts. `vendor/bust3d.js` is built from it with `npm install` and `npm run build` inside that folder. It is proprietary to sheduxdev works, see `bust/LICENSE.md`.
- `LICENSE.md`, `EULA.md` and `thank you.txt` come with the order.

There is nothing to build or install. The files run as they are.

## What you need

1. A free Supabase account and one project.
2. A GitHub account for hosting on GitHub Pages. Any static host also works.
3. About twenty minutes.

## Setup

### 1. Create the database

1. Open your Supabase project, then SQL Editor.
2. Paste the whole content of `supabase/schema.sql` and press Run.
3. If your project has no `votes` table yet, run this first.

```sql
create table if not exists public.votes (
  id bigint generated always as identity primary key,
  voter text not null,
  category text not null,
  nominee text not null,
  created_at timestamptz default now()
);
```

The script can be run again safely. It never deletes existing votes. Voting closes on 11 December 2026 at 03:30 (UTC+1) until you change it in the admin Settings page.

### 2. Point the site at your project

In Supabase open Project Settings, then API Keys. Copy the project URL and the publishable key into `config.js`.

```js
window.SSA_CONFIG = {
  url: "https://YOUR-PROJECT.supabase.co",
  key: "sb_publishable_xxx",
  discord: "https://discord.gg/yourinvite",
  site: "https://yourserver.net"
};
```

Only the publishable key goes in this file. Never paste the secret key here or anywhere on the site.

### 3. Create the admin account

1. In Supabase open Authentication, then Users, then Add user. Enter an email and a long password and tick Auto Confirm User.
2. Make that user an admin by running this in the SQL Editor with your email.

```sql
update auth.users
set raw_app_meta_data = coalesce(raw_app_meta_data, '{}'::jsonb) || '{"role":"admin"}'::jsonb
where email = 'you@example.com';
```

3. Open Authentication, then Sign In / Providers, and switch off "Allow new users to sign up". Only admins can see results and voters, but closing signups removes the noise.

Only users with the admin role can read votes. Everyone else can only cast one ballot.

### 4. Put it online with GitHub Pages

1. Create a repository and upload all files from this folder to the root.
2. Open Settings, then Pages. Choose the main branch and the root folder.
3. After a minute your site is live at `https://USERNAME.github.io/REPO/`. The ballot is at `/vote/` and the dashboard at `/admin/`.

GitHub Pages on a free account needs a public repository. That is safe here because the repository contains no secret. Pages are static, so the site stays fast and free.

If you use your own domain, update the two `og:image` addresses in `index.html` and `vote/index.html` to the new address so link previews keep working.

### 5. Rotate the keys once

The secret key from the order ticket was shared in chat. Open Project Settings, then API Keys, and rotate it. Also delete any access token you created for this project at supabase.com/dashboard/account/tokens. The site keeps working because it only uses the publishable key.

## Running the awards

- **Results.** Sign in at `/admin/`. Overview shows votes, voters, a 24 hour chart, the leaders and the latest votes. Results lists the top five of every category.
- **Voters.** Search a Discord name, open their choices, or remove all of their votes after typing their name to confirm. Export CSV downloads every vote.
- **Nominees.** Add, rename or remove nominees per category. Removing a nominee hides them from the ballot, votes they already received stay in the results.
- **Settings.** Change the closing time and your password. After the closing time the database itself refuses new votes.

## Changing content

- Nominees and the closing time are managed in the admin dashboard.
- Category names and descriptions live in the `categories` table. Edit them in Supabase under Table Editor.
- Page texts are plain HTML in `index.html`. Ballot texts are in `vote.js`.
- Colours and spacing sit at the top of `styles.css` as variables.

## How voting is protected

- One ballot per Discord name, checked in the database without regard to capital letters or spaces.
- Every choice is checked against the category list on the server.
- The closing time is enforced on the server, not in the browser.
- The admin dashboard works through a Supabase login and row level security.
- Names are typed by hand, so someone could vote under a made up name. If you need verified voters later, Supabase can add Discord login. Ask us and we can wire it in.

## Troubleshooting

- *The ballot says it could not load.* Check the URL and key in `config.js` and that `schema.sql` ran without errors.
- *Admin says the account is not an admin.* Run the SQL from step 3 again with the right email, then sign out and in.
- *A nominee shows a letter instead of a character.* Their name is not a valid Minecraft username, or mc-heads.net could not find the skin. Voting still works.
- *Old addresses like `vote.html` give a 404.* Use `/vote/` and `/admin/`.

## Third party

See `LICENSE.md`. In short, Familjen Grotesk (OFL), supabase-js, Anime.js and Three.js (MIT), and skins from mc-heads.net. The ShoreSMP logos belong to ShoreSMP. The bust rig belongs to sheduxdev works and may only be used on this site. The footer credit "Built by sheduxdev works" stays in place.
