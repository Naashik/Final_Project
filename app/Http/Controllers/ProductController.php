<?php

namespace App\Http\Controllers;

use App\Models\Product;
use Illuminate\Http\Request;
use Inertia\Inertia;

class ProductController extends Controller
{
    // 👉 SHOW PRODUCTS PAGE
    public function index()
    {
        return Inertia::render('Products', [
            'products' => Product::latest()->get()
        ]);
    }

    // 👉 STORE PRODUCT
    public function store(Request $request)
    {
        // ✅ VALIDATION
        $validated = $request->validate([
            'name' => 'required|string',
            'description' => 'required|string',
            'price' => 'required|numeric',
            'image' => 'required|image|mimes:jpg,jpeg,png|max:2048',
        ]);

        // ✅ IMAGE UPLOAD
        $path = $request->file('image')->store('products', 'public');

        // ✅ SAVE TO DATABASE
        Product::create([
            'name' => $validated['name'],
            'description' => $validated['description'],
            'price' => $validated['price'],
            'image' => $path,
        ]);

        return redirect()->back()->with('success', 'Product added successfully');
    }
}