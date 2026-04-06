import { useState } from "react";
import { Link } from "@inertiajs/react";

export default function Shop({ products = [] }) {
  const [cart, setCart] = useState([]);
  const [showCart, setShowCart] = useState(false);

  // ADD TO CART
  const addToCart = (item) => {
    setCart((prev) => {
      const exists = prev.find((i) => i.id === item.id);

      if (exists) {
        return prev.map((i) =>
          i.id === item.id ? { ...i, qty: i.qty + 1 } : i
        );
      }

      return [...prev, { ...item, qty: 1 }];
    });
  };

  // INCREASE QTY
  const increaseQty = (id) => {
    setCart((prev) =>
      prev.map((item) =>
        item.id === id ? { ...item, qty: item.qty + 1 } : item
      )
    );
  };

  // DECREASE QTY
  const decreaseQty = (id) => {
    setCart((prev) =>
      prev
        .map((item) =>
          item.id === id ? { ...item, qty: item.qty - 1 } : item
        )
        .filter((item) => item.qty > 0)
    );
  };

  // REMOVE ITEM
  const removeItem = (id) => {
    setCart((prev) => prev.filter((item) => item.id !== id));
  };

  // TOTAL
  const total = cart.reduce(
    (sum, item) => sum + item.price * item.qty,
    0
  );

  // DONATION LOGIC
  const donationTarget = 1000;

  // how many meals donated
  const meals = Math.floor(total / donationTarget);

  // progress within current 1000 block
    const progress = Math.min((total / donationTarget) * 100, 100);

  return (
    <div className="bg-gray-100 min-h-screen text-black">

      {/* NAVBAR */}
      <nav className="bg-white shadow-md sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-6 py-4 flex justify-between items-center">

          <h1 className="text-xl font-bold">KindPlate</h1>

          <div className="hidden md:flex gap-8 font-medium">
            <a href="#">Home</a>
            <a href="#">Shop</a>
            <a href="#">About</a>
            <a href="#">Contact</a>
          </div>

          <div className="flex gap-4 items-center">
            {/* CART ICON */}
            <div
              className="relative cursor-pointer"
              onClick={() => setShowCart(true)}
            >
              🛒
              {cart.length > 0 && (
                <span className="absolute -top-2 -right-2 bg-black text-white text-xs px-2 rounded-full">
                  {cart.length}
                </span>
              )}
            </div>

<Link href="/login" className="cursor-pointer">
  👤
</Link>
          </div>
        </div>
      </nav>


      {/* HERO */}
      <section className="max-w-7xl mx-auto mt-8 bg-white rounded-2xl shadow-md p-10 grid md:grid-cols-2 gap-8">
        <div className="flex flex-col justify-center">
          <h1 className="text-4xl font-bold mb-4">
            Order food. Share a meal.
          </h1>

          <p className="mb-6">
            Every Rs.1000 spent provides a meal to someone in need ❤️
          </p>

          <div className="flex gap-4">
            <button className="bg-black text-white px-6 py-3 rounded-full">
              Order Now
            </button>
            <button className="border px-6 py-3 rounded-full">
              Browse Menu
            </button>
          </div>
        </div>

        <img
          src="/food.jpg"
          className="rounded-2xl object-cover w-full h-[350px]"
        />
      </section>


      {/* CATEGORIES */}
      <section className="max-w-7xl mx-auto mt-10 px-6">
        <h2 className="text-2xl font-semibold mb-6">Categories</h2>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
          {["Burger", "Pizza", "Healthy", "Asian"].map((cat) => (
            <div
              key={cat}
              className="bg-white p-6 rounded-2xl shadow text-center hover:shadow-lg transition"
            >
              {cat}
            </div>
          ))}
        </div>
      </section>


      {/* PRODUCTS */}
    {/* PRODUCTS */}
<section className="max-w-7xl mx-auto mt-12 px-6">
  <h2 className="text-2xl font-semibold mb-6">Featured Foods</h2>

  <div className="grid md:grid-cols-3 gap-6">
    {products.length === 0 && (
      <p>No products available</p>
    )}

    {products.map((item) => (
      <div
        key={item.id}
        className="bg-white rounded-2xl shadow p-4 hover:shadow-lg transition"
      >
        {/* IMAGE */}
        <img
          src={`/storage/${item.image}`}
          className="rounded-xl mb-3 w-full h-40 object-cover"
        />

        {/* NAME */}
        <h3 className="font-semibold text-lg">{item.name}</h3>

        {/* DESCRIPTION */}
        <p className="text-sm mb-2">{item.description}</p>

        {/* PRICE */}
        <p className="mb-2 font-semibold">Rs. {item.price}</p>

        {/* ADD TO CART */}
        <button
          onClick={() =>
            addToCart({
              id: item.id,
              name: item.name,
              price: item.price,
              image: `/storage/${item.image}`,
            })
          }
          className="w-full bg-black text-white py-2 rounded-full"
        >
          Add to Cart
        </button>
      </div>
    ))}
  </div>
</section>


      {/* CART SIDEBAR */}
      {showCart && (
        <div className="fixed inset-0 z-50 flex">

          {/* OVERLAY */}
          <div
            className="bg-black/50 w-full"
            onClick={() => setShowCart(false)}
          ></div>

          {/* PANEL */}
          <div className="w-80 bg-white p-6 overflow-y-auto">

            <h2 className="text-xl font-semibold mb-4">Your Cart</h2>

            {cart.length === 0 ? (
              <p>No items in cart</p>
            ) : (
              cart.map((item) => (
                <div key={item.id} className="flex gap-4 mb-4 border-b pb-3">

                  <img src={item.image} className="w-16 h-16 rounded" />

                  <div className="flex-1">
                    <h3 className="font-semibold">{item.name}</h3>
                    <p>Rs. {item.price}</p>

                    <div className="flex items-center gap-3 mt-2">
                      <button
                        onClick={() => decreaseQty(item.id)}
                        className="px-2 bg-gray-200 rounded"
                      >
                        -
                      </button>

                      <span>{item.qty}</span>

                      <button
                        onClick={() => increaseQty(item.id)}
                        className="px-2 bg-gray-200 rounded"
                      >
                        +
                      </button>
                    </div>
                  </div>

                  <button
                    onClick={() => removeItem(item.id)}
                    className="text-red-500 font-bold"
                  >
                    ✕
                  </button>

                </div>
              ))
            )}

            {/* DONATION PROGRESS */}
            <div className="mt-4">

              <p className="text-sm mb-2">
                Every Rs.1000 spent provides a meal to someone in need ❤️
              </p>

              <div className="w-full bg-gray-200 rounded-full h-3 overflow-hidden">
                <div
                  className="bg-black h-3 transition-all duration-300"
                  style={{ width: `${progress}%` }}
                ></div>
              </div>

              <p className="text-xs mt-2">
  Rs. {total} / Rs. {donationTarget}
</p>

              {meals > 0 && (
                <p className="text-green-600 text-sm mt-2 font-semibold">
                  🎉 You've provided {meals} meal{meals > 1 ? "s" : ""}!
                </p>
              )}
            </div>

            {/* TOTAL */}
            <div className="mt-4 font-semibold">
              Total: Rs. {total}
            </div>

       <button
  onClick={() => {
    localStorage.setItem("cart", JSON.stringify(cart));
    window.location.href = "/checkout";
  }}
  className="w-full mt-6 bg-black text-white py-3 rounded-full"
>
  Checkout
</button>

          </div>
        </div>
      )}


      {/* FOOTER */}
      <footer className="bg-black text-white mt-16">
        <div className="max-w-7xl mx-auto px-6 py-10 grid md:grid-cols-3 gap-8">

          <div>
            <h2 className="font-bold text-lg mb-3">KindPlate</h2>
            <p>Order food and help someone in need.</p>
          </div>

          <div>
            <h3 className="font-semibold mb-3">Quick Links</h3>
            <ul className="space-y-2">
              <li>Home</li>
              <li>Shop</li>
              <li>About</li>
              <li>Contact</li>
            </ul>
          </div>

          <div>
            <h3 className="font-semibold mb-3">Contact</h3>
            <p>info@kindplate.com</p>
          </div>

        </div>

        <div className="text-center pb-4">
          © 2026 KindPlate. All rights reserved.
        </div>
      </footer>

    </div>
  );
}