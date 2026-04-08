<?php

namespace App\Http\Controllers;

use App\Models\Order;
use App\Models\Product;
use Inertia\Inertia;

class DashboardController extends Controller
{
    public function index()
    {
        return Inertia::render('Dashboard', [
            'orders' => Order::latest()->get(),
            'products' => Product::latest()->get(),
        ]);
    }
}