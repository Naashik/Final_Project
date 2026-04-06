<?php

use Illuminate\Support\Facades\Route;
use Laravel\Fortify\Features;
use Inertia\Inertia;
use App\Http\Controllers\ProductController;
use App\Models\Product;

Route::get('/', function () {
    return Inertia::render('Home', [
        'products' => Product::latest()->get(),
        'canRegister' => Features::enabled(Features::registration()),
    ]);
})->name('home');

Route::middleware(['auth', 'verified'])->group(function () {
    Route::inertia('dashboard', 'dashboard')->name('dashboard');
});


Route::get('/checkout', function () {
    return Inertia::render('Checkout');
});

Route::get('/products', [ProductController::class, 'index'])->name('products');
Route::post('/products', [ProductController::class, 'store']);


require __DIR__.'/settings.php';
