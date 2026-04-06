import { Link } from "@inertiajs/react";

export default function PublicLayout({ children, cart = [], setShowCart }) {
  return (
    <div className="bg-gray-100 min-h-screen text-black">

      {/* NAVBAR */}
      <nav className="bg-white shadow-md sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-6 py-4 flex justify-between items-center">

          <h1 className="text-xl font-bold"><span>Kind</span>Plate</h1>

          <div className="hidden md:flex gap-8 font-medium">
            <a href="/">Home</a>
            <a href="/shop">Shop</a>
            <a href="#">About</a>
            <a href="#">Contact</a>
          </div>

          <div className="flex gap-4 items-center">
            <div className="cursor-pointer" onClick={() => setShowCart?.(true)}>
              🛒
              {cart.length > 0 && (
                <span className="ml-1 text-xs bg-black text-white px-2 rounded-full">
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

      {/* PAGE CONTENT */}
      {children}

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