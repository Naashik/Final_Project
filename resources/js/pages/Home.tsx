import { useState, useEffect } from "react";
import { Link, router } from "@inertiajs/react";
import { Head } from '@inertiajs/react'

// =========================
// TYPE DEFINITIONS
// =========================
interface Product {
    id: number;
    name: string;
    description: string;
    price: number;
    image: string;
}

interface CartItem {
    id: number;
    name: string;
    price: number;
    qty: number;
    image: string;
}

interface ShopProps {
    products?: Product[];
}

// =========================
// COMPONENT
// =========================
export default function Shop({ products = [] }: ShopProps) {

    // =========================
    // CART (PERSISTENT)
    // =========================
    const [cart, setCart] = useState<CartItem[]>(() => {
        if (typeof window !== "undefined") {
            return JSON.parse(localStorage.getItem("cart") || "[]");
        }
        return [];
    });

    const [showCart, setShowCart] = useState<boolean>(false);
    const [search, setSearch] = useState<string>("");
    const [isMobileMenuOpen, setIsMobileMenuOpen] = useState<boolean>(false);

    // SAVE CART TO LOCALSTORAGE ON CHANGE
    useEffect(() => {
        localStorage.setItem("cart", JSON.stringify(cart));
    }, [cart]);

    // Close mobile menu when window resizes to desktop
    useEffect(() => {
        const handleResize = () => {
            if (window.innerWidth >= 768) {
                setIsMobileMenuOpen(false);
            }
        };
        window.addEventListener("resize", handleResize);
        return () => window.removeEventListener("resize", handleResize);
    }, []);

    // =========================
    // ADD TO CART
    // =========================
    const addToCart = (item: CartItem) => {
        setCart((prev: CartItem[]) => {
            const exists = prev.find((i: CartItem) => i.id === item.id);

            if (exists) {
                return prev.map((i: CartItem) =>
                    i.id === item.id ? { ...i, qty: i.qty + 1 } : i
                );
            }

            return [...prev, { ...item, qty: 1 }];
        });
    };

    // =========================
    // INCREASE QTY
    // =========================
    const increaseQty = (id: number) => {
        setCart((prev: CartItem[]) =>
            prev.map((item: CartItem) =>
                item.id === id ? { ...item, qty: item.qty + 1 } : item
            )
        );
    };

    // =========================
    // DECREASE QTY
    // =========================
    const decreaseQty = (id: number) => {
        setCart((prev: CartItem[]) =>
            prev
                .map((item: CartItem) =>
                    item.id === id ? { ...item, qty: item.qty - 1 } : item
                )
                .filter((item: CartItem) => item.qty > 0)
        );
    };

    // =========================
    // REMOVE ITEM
    // =========================
    const removeItem = (id: number) => {
        setCart((prev: CartItem[]) => prev.filter((item: CartItem) => item.id !== id));
    };

    // =========================
    // TOTAL
    // =========================
    const total: number = cart.reduce(
        (sum: number, item: CartItem) => sum + item.price * item.qty,
        0
    );

    const donationTarget: number = 3000;
    const meals: number = Math.floor(total / donationTarget);
    const progress: number = Math.min((total / donationTarget) * 100, 100);

    const filteredProducts: Product[] = products.filter((item: Product) =>
        item.name.toLowerCase().includes(search.toLowerCase())
    );

    return (
        <div className="bg-gray-100 min-h-screen text-black">
             <Head title="Home" /> 
            {/* ================= NAVBAR ================= */}
            <nav className="bg-white shadow-md sticky top-0 z-50">
                <div className="max-w-7xl mx-auto px-6 py-4 flex justify-between items-center">
                    
                    <h1 className="text-xl font-bold">KindPlate</h1>

                    {/* Desktop Navigation - Hidden on mobile */}
                    <div className="hidden md:flex gap-8 font-medium">
                        <a href="/">Home</a>
                        <a href="/about">About</a>
                        <a href="/contact">Contact</a>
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

                        <Link href="/login">👤</Link>

                        {/* Hamburger Menu Button - Visible only on mobile */}
                        <button
                            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
                            className="md:hidden flex flex-col gap-1.5 p-2"
                            aria-label="Toggle menu"
                        >
                            <span className={`w-6 h-0.5 bg-black transition-all duration-300 ${isMobileMenuOpen ? 'rotate-45 translate-y-2' : ''}`} />
                            <span className={`w-6 h-0.5 bg-black transition-all duration-300 ${isMobileMenuOpen ? 'opacity-0' : ''}`} />
                            <span className={`w-6 h-0.5 bg-black transition-all duration-300 ${isMobileMenuOpen ? '-rotate-45 -translate-y-2' : ''}`} />
                        </button>
                    </div>
                </div>

                {/* Mobile Navigation Menu - Slides down when hamburger is clicked */}
                <div className={`md:hidden overflow-hidden transition-all duration-300 ease-in-out ${isMobileMenuOpen ? 'max-h-64 border-t border-gray-100' : 'max-h-0'}`}>
                    <div className="px-6 py-4 flex flex-col gap-4 font-medium bg-white">
                        <a href="/" className="hover:text-gray-600 transition" onClick={() => setIsMobileMenuOpen(false)}>Home</a>
                        <a href="/about" className="hover:text-gray-600 transition" onClick={() => setIsMobileMenuOpen(false)}>About</a>
                        <a href="/contact" className="hover:text-gray-600 transition" onClick={() => setIsMobileMenuOpen(false)}>Contact</a>
                    </div>
                </div>
            </nav>

            {/* ================= HERO ================= */}
            <section className="max-w-7xl mx-auto mt-8 bg-white rounded-2xl shadow-md p-10 grid md:grid-cols-2 gap-8">
                <div className="flex flex-col justify-center">
                    <h1 className="text-4xl font-bold mb-4">
                        Order food. Share a meal.
                    </h1>

                    <p className="mb-6">
                        Every Rs.3000 spent provides a meal to someone in need ❤️
                    </p>
                </div>

                <img
                    src="/food.jpg"
                    className="rounded-2xl object-cover w-full h-[350px]"
                    alt="Hero"
                />
            </section>

            {/* ================= PRODUCTS ================= */}
            <section className="max-w-7xl mx-auto mt-12 px-6">
                <div className="flex flex-col sm:flex-row justify-between items-center gap-4 mb-6">
                    <h2 className="text-2xl font-semibold">Featured Foods</h2>

                    <input
                        type="text"
                        placeholder="Search food..."
                        value={search}
                        onChange={(e: React.ChangeEvent<HTMLInputElement>) => setSearch(e.target.value)}
                        className="px-4 py-2 border rounded-full w-full sm:w-64"
                    />
                </div>

                <div className="grid sm:grid-cols-2 md:grid-cols-3 gap-6">
                    {products.length === 0 && <p>No products available</p>}

                    {filteredProducts.map((item: Product) => (
                        <div
                            key={item.id}
                            className="bg-white rounded-2xl shadow p-4 hover:shadow-lg transition"
                        >
                            <img
                                src={`/storage/${item.image}`}
                                className="rounded-xl mb-3 w-full h-40 object-cover"
                                alt={item.name}
                            />

                            <h3 className="font-semibold text-lg">{item.name}</h3>
                            <p className="text-sm mb-2">{item.description}</p>
                            <p className="mb-2 font-semibold">Rs. {item.price}</p>

                            <button
                                onClick={() =>
                                    addToCart({
                                        id: item.id,
                                        name: item.name,
                                        price: item.price,
                                        image: `/storage/${item.image}`,
                                        qty: 1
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

            {/* ================= CART SIDEBAR ================= */}
            {showCart && (
                <div className="fixed inset-0 z-50 flex">
                    {/* OVERLAY */}
                    <div
                        className="bg-black/50 w-full"
                        onClick={() => setShowCart(false)}
                    />

                    {/* PANEL - Responsive width */}
                    <div className="w-full md:w-[28rem] lg:w-[30rem] bg-white p-6 shadow-2xl flex flex-col h-full">
                        <div className="flex justify-between items-center mb-6 border-b pb-4">
                            <h2 className="text-xl font-bold">Your Cart</h2>
                            <button onClick={() => setShowCart(false)} className="text-2xl hover:text-gray-500">✕</button>
                        </div>

                        {/* SCROLLABLE AREA */}
                        <div className="flex-1 overflow-y-auto pr-2">
                            {cart.length === 0 ? (
                                <p className="text-gray-500 text-center mt-10">No items in cart</p>
                            ) : (
                                cart.map((item: CartItem) => (
                                    <div key={item.id} className="flex gap-4 mb-4 border-b pb-4 items-center">
                                        <img src={item.image} className="w-16 h-16 md:w-20 md:h-20 rounded-lg object-cover flex-shrink-0 shadow-sm" alt={item.name} />

                                        <div className="flex-1">
                                            <h3 className="font-semibold text-gray-800 text-sm md:text-base">{item.name}</h3>
                                            <p className="text-sm text-gray-600">Rs. {item.price}</p>

                                            <div className="flex items-center gap-3 mt-2">
                                                <button
                                                    onClick={() => decreaseQty(item.id)}
                                                    className="w-7 h-7 md:w-8 md:h-8 flex items-center justify-center bg-gray-100 rounded-full font-bold hover:bg-gray-200"
                                                >
                                                    -
                                                </button>
                                                <span className="font-semibold w-4 text-center">{item.qty}</span>
                                                <button
                                                    onClick={() => increaseQty(item.id)}
                                                    className="w-7 h-7 md:w-8 md:h-8 flex items-center justify-center bg-gray-100 rounded-full font-bold hover:bg-gray-200"
                                                >
                                                    +
                                                </button>
                                            </div>
                                        </div>

                                        <button
                                            onClick={() => removeItem(item.id)}
                                            className="text-red-400 hover:text-red-600 font-bold px-2"
                                        >
                                            ✕
                                        </button>
                                    </div>
                                ))
                            )}
                        </div>

                        {/* STICKY FOOTER */}
                        {cart.length > 0 && (
                            <div className="mt-auto border-t pt-6 bg-white">
                                <div className="mb-4">
                                    <p className="text-sm mb-2 text-center text-gray-700">
                                        Every Rs.3000 spent provides a meal ❤️
                                    </p>
                                    <div className="w-full bg-gray-200 rounded-full h-2.5">
                                        <div
                                            className="bg-green-500 h-2.5 rounded-full transition-all duration-500"
                                            style={{ width: `${progress}%` }}
                                        />
                                    </div>
                                    <div className="flex justify-between text-[10px] mt-1 text-gray-500 uppercase font-bold">
                                        <span>Rs. {total}</span>
                                        <span>Target: Rs. {donationTarget}</span>
                                    </div>
                                    {meals > 0 && (
                                        <p className="text-green-600 text-sm mt-3 font-bold text-center animate-bounce">
                                            🎉 You've provided {meals} meal{meals > 1 ? "s" : ""}!
                                        </p>
                                    )}
                                </div>

                                <div className="flex justify-between items-center mb-6">
                                    <span className="text-lg text-gray-600 font-medium">Grand Total</span>
                                    <span className="text-2xl font-bold font-mono">Rs. {total.toLocaleString()}</span>
                                </div>

                                <button
                                    onClick={() => {
                                        localStorage.setItem("cart", JSON.stringify(cart));
                                        setShowCart(false);
                                        router.visit("/checkout");
                                    }}
                                    className="w-full bg-black text-white py-4 rounded-xl font-bold text-lg hover:bg-gray-800 transition shadow-lg"
                                >
                                    Proceed to Checkout
                                </button>
                            </div>
                        )}
                    </div>
                </div>
            )}

            {/* ================= FOOTER ================= */}
            <footer className="bg-black text-white mt-20">
                <div className="max-w-7xl mx-auto px-6 py-10 grid md:grid-cols-3 gap-8 text-center md:text-left">
                    <div>
                        <h2 className="font-bold text-lg mb-3">KindPlate</h2>
                        <p className="text-gray-400">Order food and help someone in need.</p>
                    </div>
                    <div>
                        <h3 className="font-semibold mb-3">Quick Links</h3>
                        <ul className="text-gray-400 space-y-1">
                            <li><a href="/">Home</a></li>
                            <li><a href="/about">About</a></li>
                            <li><a href="/contact">Contact</a></li>
                        </ul>
                    </div>
                    <div>
                        <h3 className="font-semibold mb-3">Contact</h3>
                        <p className="text-gray-400">info@kindplate.com</p>
                    </div>
                </div>
                <div className="text-center pb-4 text-gray-500 text-xs">© 2026 KindPlate. All rights reserved.</div>
            </footer>
        </div>
    );
}