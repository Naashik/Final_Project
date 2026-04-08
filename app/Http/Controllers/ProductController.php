<?php

namespace App\Http\Controllers;

use App\Models\Product;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Illuminate\Support\Facades\Storage;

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

        // ✅ SAVE
        Product::create([
            'name' => $validated['name'],
            'description' => $validated['description'],
            'price' => $validated['price'],
            'image' => $path,
        ]);

        return redirect()->route('products')
            ->with('success', 'Product added successfully');
    }

    // 👉 UPDATE PRODUCT
    public function update(Request $request, $id)
    {
        $product = Product::findOrFail($id);

        // ✅ VALIDATION
        $validated = $request->validate([
            'name' => 'required|string',
            'description' => 'required|string',
            'price' => 'required|numeric',
            'image' => 'nullable|image|mimes:jpg,jpeg,png|max:2048',
        ]);

        // ✅ UPDATE FIELDS
        $product->name = $validated['name'];
        $product->description = $validated['description'];
        $product->price = $validated['price'];

        // ✅ UPDATE IMAGE (if exists)
        if ($request->hasFile('image')) {

            // delete old image
            if ($product->image && Storage::disk('public')->exists($product->image)) {
                Storage::disk('public')->delete($product->image);
            }

            // store new image
            $path = $request->file('image')->store('products', 'public');
            $product->image = $path;
        }

        $product->save();

        return redirect()->route('products')
            ->with('success', 'Product updated successfully');
    }

    // 👉 DELETE PRODUCT
    // ProductController.php

public function destroy($id)
{
    $product = Product::findOrFail($id);

    if ($product->image && Storage::disk('public')->exists($product->image)) {
        Storage::disk('public')->delete($product->image);
    }

    $product->delete();

    // Change this line to use back() or explicitly redirect with 303
    return redirect()->back(303)->with('success', 'Product deleted successfully');
}
}