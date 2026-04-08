<?php

namespace App\Http\Controllers;

use App\Models\Order;
use App\Models\OrderItem;
use Illuminate\Http\Request;
use Illuminate\Support\Str;

class OrderController extends Controller
{
    public function store(Request $request)
    {
        $request->validate([
            'name' => 'required',
            'phone' => 'required',
            'address' => 'required',
            'city' => 'required',
            'payment' => 'required',
            'cart' => 'required|array',
        ]);

        // ✅ ORDER NUMBER
        $orderNumber = 'ORD-' . strtoupper(Str::random(8));

        // ✅ MEALS
        $meals = floor($request->total / 1000);

        // CREATE ORDER
        try {
    $order = Order::create([
        'order_number' => $orderNumber,
        'name' => $request->name,
        'phone' => $request->phone,
        'email' => $request->email,
        'address' => $request->address,
        'city' => $request->city,
        'postal' => $request->postal,
        'notes' => $request->notes,
        'payment' => $request->payment,
        'total' => $request->total,
        'meals_contributed' => $meals,
    ]);
} catch (\Exception $e) {
    return response()->json([
        'error' => $e->getMessage()
    ], 500);
}

        // SAVE ITEMS
        foreach ($request->cart as $item) {
            OrderItem::create([
                'order_id' => $order->id,
                'name' => $item['name'],
                'price' => $item['price'],
                'qty' => $item['qty'],
            ]);
        }

        return response()->json([
            'success' => true,
            'order_number' => $orderNumber,
            'meals' => $meals,
        ]);
    }
}