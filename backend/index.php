<?php
require __DIR__ . '/vendor/autoload.php';

require_once __DIR__ . '/services/CategoryService.php';
require_once __DIR__ . '/services/MenuItemService.php';
require_once __DIR__ . '/services/RestaurantTableService.php';
require_once __DIR__ . '/services/ReservationService.php';
require_once __DIR__ . '/services/UserService.php';
require_once __DIR__ . '/services/AuthService.php';
require_once __DIR__ . '/middleware/AuthMiddleware.php';
require_once __DIR__ . '/middleware/RoleMiddleware.php';
require_once __DIR__ . '/services/ContactMessageService.php';
require_once __DIR__ . '/services/OpenMeteoService.php';
require_once __DIR__ . '/services/MealDbService.php';

Flight::register('category_service', 'CategoryService');
Flight::register('menu_item_service', 'MenuItemService');
Flight::register('table_service', 'RestaurantTableService');
Flight::register('reservation_service', 'ReservationService');
Flight::register('user_service', 'UserService');
Flight::register('auth_service', 'AuthService');
Flight::register('contact_message_service', 'ContactMessageService');
Flight::register('open_meteo_service', 'OpenMeteoService');
Flight::register('meal_service', 'MealDbService');

require_once __DIR__ . '/middleware/RequestLogMiddleware.php';
require_once __DIR__ . '/middleware/ErrorMiddleware.php';

$request_logger = new RequestLogMiddleware();
Flight::before('start', function () use ($request_logger) {
    $request_logger->before();
});

$error_handler = new ErrorMiddleware();
Flight::map('error', [$error_handler, 'handle']);
Flight::map('notFound', [$error_handler, 'not_found']);

Flight::route('GET /', function () {
    Flight::json(['message' => 'The backend is running.']);
});

require_once __DIR__ . '/routes/AuthRoutes.php';
require_once __DIR__ . '/routes/CategoryRoutes.php';
require_once __DIR__ . '/routes/MenuItemRoutes.php';
require_once __DIR__ . '/routes/ContactMessageRoutes.php';
require_once __DIR__ . '/routes/WeatherRoutes.php';
require_once __DIR__ . '/routes/MealRoutes.php';

Flight::group('', function () {
    require_once __DIR__ . '/routes/ReservationRoutes.php';
}, [new AuthMiddleware()]);

Flight::group('', function () {
    require_once __DIR__ . '/routes/TableRoutes.php';
    require_once __DIR__ . '/routes/UserRoutes.php';
}, [new AuthMiddleware(), new RoleMiddleware([Roles::ADMIN])]);

Flight::start();
