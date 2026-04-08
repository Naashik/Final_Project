<?php

namespace App\Http\Controllers;

use App\Models\Order;
use Illuminate\Support\Facades\Auth;
use Inertia\Inertia;

class UserDashboardController extends Controller
{
    // ✅ USER DASHBOARD PAGE
    public function dashboard()
{
    $orders = Order::where('email', auth()->user()->email)
        ->latest()
        ->get();

    return Inertia::render('UserDashboard', [
        'orders' => $orders
    ]);
}

    // ✅ ORDERS PAGE
    public function orders()
    {
        $orders = Order::with('items')
            ->where('email', Auth::user()->email)
            ->latest()
            ->get();

        return Inertia::render('Orders', [
            'orders' => $orders
        ]);
    }
}