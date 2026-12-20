# Verdant Restaurant

Verdant is a single-page restaurant application for IT-2001 Web Programming. Guests can browse available dishes and send messages. Customers can book tables, review their reservations and cancel upcoming bookings. Administrators manage the restaurant through the admin panel.

The HTML, CSS and JavaScript frontend uses Bootstrap, jQuery and SPApp. AJAX requests go to FlightPHP routes. Middleware checks the JWT and role for protected operations. Services apply business rules and DAOs use PDO to access MySQL.

## Run locally with XAMPP

1. Place the project in `C:\xampp\htdocs\MuhamedSekic\IT-2001-Web-Programming`. Start Apache and MySQL. Enable Apache rewrite rules and allow `.htaccess` overrides. Use PHP 8.2 or later with PDO MySQL and cURL, and install Composer.
2. From the repository root in PowerShell, install the PHP dependencies and create the local configuration if it is missing.

```powershell
composer install --working-dir=backend
if (!(Test-Path backend/config/config.php)) {
    Copy-Item backend/config/config.example.php backend/config/config.php
}
php -r "echo bin2hex(random_bytes(32)), PHP_EOL;"
```

3. In `backend/config/config.php`, set the default value in `JWT_SECRET()` to the generated string. Set the database host, port, name, user and password to match XAMPP. The sample database is named `verdant`. Apache environment variables with the same names override these defaults. Keep the local configuration private.
4. **Back up any existing verdant database first.** The sample SQL drops and recreates it. On a fresh local installation, open [phpMyAdmin](http://localhost/phpmyadmin/), select Import and choose [verdant.sql](backend/database/verdant.sql).
5. Make sure PHP can write to `backend/logs/`. Open [Verdant](http://localhost/MuhamedSekic/IT-2001-Web-Programming/frontend/#home). Adjust the URL if your folder differs. Internet access is needed for jQuery, Swagger UI and the external services.

## Local sample accounts

| Role | Email | Password | Access |
| --- | --- | --- | --- |
| Customer | amina@example.com | user123 | Create, view and cancel personal reservations |
| Admin | admin@verdant.com | admin123 | Manage all six entities |

These accounts come from the sample SQL. Replace the demo credentials before public deployment.

## Data relationships

- Each user can have many reservations. Deleting a user also deletes their reservations.
- A reservation belongs to one user and can have one assigned restaurant table. Deleting a table clears its assignment.
- Each menu item belongs to one category. Move or delete its dishes before deleting a category.
- Contact messages can belong to a user or come from a guest. Deleting a user keeps their messages and clears the link.

In the admin panel, edit a menu item and set its image URL to an HTTP or HTTPS link or a file under `assets/img/` relative to the frontend. Dishes without a working photo still show their name and price.

## API and logs

Open [Swagger UI](http://localhost/MuhamedSekic/IT-2001-Web-Programming/backend/public/v1/docs/). Run `POST /auth/login` with a sample email and password. Paste the returned token into **Authorize** without quotes or the Bearer prefix. Run `GET /auth/me` to confirm your identity and role.

- Open-Meteo supplies a 16-day Vitez forecast through `GET /weather/forecast?city=Vitez&days=16`. Select a reservation date to see indoor or outdoor seating advice. Booking still works if the forecast is unavailable.

Use `backend/logs/info.log` to trace requests, successful logins, registrations and external calls. Check `backend/logs/error.log` for rejected requests, failed logins and service errors.

## Deployment

The public URL is pending Milestone 5.
