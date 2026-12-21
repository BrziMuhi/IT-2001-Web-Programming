# IT-2001-Web-Programming

Project for course IT-2001-Web-Programming

## Verdant — Restaurant Web Application

### Project description

Verdant is a restaurant website where visitors can browse the menu, learn about the restaurant, send contact messages and request table reservations. The project also includes registered customer accounts and an administration interface for managing restaurant data.

### Roles

**Admin**
- Manages restaurant tables and reservations.
- Adds, updates and deletes menu items and categories.
- Manages registered users.
- Views and manages customer contact messages.

**User (Customer)**
- Registers and logs into their account.
- Browses the restaurant menu and food categories.
- Makes, views and cancels their own reservations.
- Views restaurant information and contacts the restaurant.

### Database entities and relationships

- Users – One user can have multiple reservations.
- Reservations – Each reservation belongs to a user and can be assigned to a restaurant table.
- Restaurant tables – One table can have multiple reservations at different times.
- Categories – One category can contain multiple menu items.
- Menu items – Each menu item belongs to one category.
- Contact messages – Messages can be submitted by registered users or visitors.

### Test accounts

| Role | Email | Password |
|---|---|---|
| Admin | admin@verdant.com | admin123 |
| User | amina@example.com | user123 |

### External API

The application uses [Open-Meteo](https://open-meteo.com/) to retrieve weather information for Vitez. When a customer selects a reservation date, the application recommends indoor or outdoor seating based on weather conditions.

The application also uses [TheMealDB](https://www.themealdb.com/)
to display random recipes on the home page, including ingredients,
preparation instructions and images.

### How to run the project locally

1. Install XAMPP and Composer.
2. Place the project inside the `htdocs` directory.
3. Start Apache and MySQL.
4. Import `backend/database/verdant.sql` using phpMyAdmin. Back up any existing Verdant database first.
5. Open the backend directory in the terminal and run `composer install`.
6. Copy `config.example.php` to `config.php` inside `backend/config/` and configure the database credentials and JWT secret.
7. Open the application in your browser.

### Links

- [Local application](http://localhost/MuhamedSekic/IT-2001-Web-Programming/frontend/#home)
- [Swagger documentation](http://localhost/MuhamedSekic/IT-2001-Web-Programming/backend/public/v1/docs/)
- Deployed application – To be added in Milestone 5.
