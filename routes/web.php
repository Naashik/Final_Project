<?php

use Illuminate\Support\Facades\Route;
use Laravel\Fortify\Features;
use Inertia\Inertia;

use App\Http\Controllers\ProductController;
use App\Http\Controllers\OrderController;
use App\Http\Controllers\UserDashboardController;
use App\Http\Controllers\DashboardController;
use App\Models\Product;

/*
|--------------------------------------------------------------------------
| PUBLIC ROUTES
|--------------------------------------------------------------------------
*/

Route::get('/', function () {
    return Inertia::render('Home', [
        'products' => Product::latest()->get(),
        'canRegister' => Features::enabled(Features::registration()),
    ]);
})->name('home');

Route::get('/checkout', function () {
    return Inertia::render('Checkout');
});

Route::post('/orders', [OrderController::class, 'store'])
    ->name('orders.store');


/*
|--------------------------------------------------------------------------
| USER ROUTES
|--------------------------------------------------------------------------
*/

Route::middleware(['auth'])->group(function () {

    Route::get('/user-dashboard', [UserDashboardController::class, 'dashboard'])
        ->name('user.dashboard');

    Route::get('/orders', [UserDashboardController::class, 'orders'])
        ->name('orders');
});


/*
|--------------------------------------------------------------------------
| ADMIN ROUTES
|--------------------------------------------------------------------------
*/

Route::middleware(['auth', 'admin'])->group(function () {

    // ✅ Dashboard (FIXED - NO extra middleware)
    Route::get('/dashboard', [DashboardController::class, 'index'])
        ->name('dashboard');

    // =========================
    // PRODUCTS CRUD
    // =========================

    Route::get('/products', [ProductController::class, 'index'])
        ->name('products');

    Route::post('/products', [ProductController::class, 'store'])
        ->name('products.store');

    Route::put('/products/{id}', [ProductController::class, 'update'])
        ->name('products.update');

    Route::delete('/products/{id}', [ProductController::class, 'destroy'])
        ->name('products.destroy');
});

require __DIR__ . '/settings.php';