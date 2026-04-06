<?php

namespace App\Http\Controllers;

use App\Models\Product;
use Illuminate\Http\Request;
use Inertia\Inertia;

class ProductController extends Controller
{
public function index()
{
    return Inertia::render('Products', [
        'products' => Product::latest()->get(),
    ]);
}


    public function store(Request $request)
    {
        // ✅ VALIDATION
        $request->validate([
            'name' => 'required',
            'description' => 'required',
            'price' => 'required|numeric',
            'image' => 'required|image|mimes:jpg,jpeg,png|max:2048',
        ]);

        // ✅ IMAGE UPLOAD
        $path = $request->file('image')->store('products', 'public');

        // ✅ SAVE TO DATABASE
        Product::create([
            'name' => $request->name,
            'description' => $request->description,
            'price' => $request->price,
            'image' => $path,
        ]);

        

        // ✅ RETURN BACK
        return redirect()->back()->with('success', 'Product added successfully');
    }
}