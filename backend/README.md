# Paila Nepal — cPanel Deployment Guide

React static front-end + native PHP REST API + MySQL, for standard shared
cPanel hosting (no Node.js needed on the server).

```
yourdomain.com/            ← built React app (dist/*)         public_html/
yourdomain.com/api/        ← PHP endpoints (backend/api/*)    public_html/api/
yourdomain.com/uploads/    ← CMS-uploaded logos               public_html/uploads/
yourdomain.com/#/admin     ← Admin CMS (part of the React app)
```

## 1. Build the front-end (local machine)

```bash
npm install
npm run build
```

> To point the app at an API on another domain, build with
> `VITE_API_BASE_URL=https://api.yourdomain.com npm run build`.
> Default is the relative `/api`, which is what you want on cPanel.

## 2. Create the MySQL database

1. cPanel → **MySQL Databases**: create `pailanepal_db`, a user, grant **ALL PRIVILEGES**.
2. cPanel → **phpMyAdmin** → select the database → **Import** → `backend/schema.sql` → **Go**.

## 3. Upload the PHP API

1. File Manager → `public_html/` → create folder `api`.
2. Upload everything from `backend/api/` into `public_html/api/`
   (`config.php`, `db.php`, `helpers.php`, `login.php`, `packages.php`,
   `bookings.php`, `blogs.php`, `settings.php`, `gallery.php`, `log.php`,
   `upload.php`, `.htaccess`).
   The logo uploader creates `public_html/uploads/` automatically; create it
   manually (chmod 755) if your host blocks folder creation.
3. Edit `public_html/api/config.php`: DB credentials, `TOKEN_SECRET`,
   and lock `CORS_ORIGINS` to `['https://yourdomain.com']` in production.
4. Upload `backend/create_admin.php` to `public_html/`, visit it once
   (creates `admin` / `admin123`), **then delete it**.

Smoke tests: `https://yourdomain.com/api/settings.php` and `.../api/packages.php`
should both return JSON.

## 4. Upload the front-end

1. Upload everything **inside** `dist/` into `public_html/`.
2. Upload `backend/dist.htaccess.txt` as `public_html/.htaccess` (rename it!).

## 5. Log in & change password

- URL: `https://yourdomain.com/#/admin/login` · `admin` / `admin123`
- New hash: `php -r "echo password_hash('NewPassword', PASSWORD_DEFAULT);"`
  then `UPDATE users SET password_hash = '…' WHERE username = 'admin';`
- CMS sessions time out after 30 minutes of inactivity (with a warning countdown).

## Production checklist

- [ ] HTTPS enabled; force HTTPS in cPanel
- [ ] `create_admin.php` deleted
- [ ] `TOKEN_SECRET` + DB password changed
- [ ] `CORS_ORIGINS` locked to your domain
- [ ] Test booking on the live site appears in **Admin → Bookings** as *Pending*

## Troubleshooting

| Symptom | Fix |
|---|---|
| Site loads but shows demo data | `/api/settings.php` unreachable — check `api/` location + `config.php` credentials. |
| `500` on every `/api/` call | Wrong DB credentials, or schema not imported. |
| `401` on every admin call | Token expired (12 h) — log in again; check `TOKEN_SECRET`. |
| `Authorization` header lost | Keep the rewrite rule in `api/.htaccess` (some CGI hosts need the `SetEnvIf` line). |
| Logo upload fails (404) | `api/upload.php` is missing — upload it into `public_html/api/`. |
| Logo upload fails (403) | mod_security blocked the request — ask your host to whitelist it, or upload the image via File Manager and paste its URL in the CMS instead. |
| Logo upload fails (413 / "exceeds limits") | Raise `upload_max_filesize` and `post_max_size` in cPanel → MultiPHP INI Editor (e.g. 8M). |
| Logo upload fails ("not writable") | Create `public_html/uploads/` manually in File Manager with permissions 755. |
