import { useState, useEffect } from "react";
import { Link, router } from "@inertiajs/react";

// =========================
// TYPE DEFINITIONS
// =========================
interface CartItem {
    id: number;
    name: string;
    price: number;
    qty: number;
    image: string;
}

interface PublicLayoutProps {
    children: React.ReactNode;
}

// =========================
// COMPONENT
// =========================
export default function PublicLayout({ children }: PublicLayoutProps) {
    const [cart, setCart] = useState<CartItem[]>([]);
    const [showCart, setShowCart] = useState<boolean>(false);
    const [isMobileMenuOpen, setIsMobileMenuOpen] = useState<boolean>(false);

    // 1. Initial Load
    useEffect(() => {
        const savedCart: CartItem[] = JSON.parse(localStorage.getItem("cart") || "[]");
        setCart(savedCart);
    }, []);

    // 2. Listen for "Add to Cart" events from other pages
    useEffect(() => {
        const syncCart = (): void => {
            const updatedCart: CartItem[] = JSON.parse(localStorage.getItem("cart") || "[]");
            setCart(updatedCart);
        };
        window.addEventListener("cart-updated", syncCart);
        return () => window.removeEventListener("cart-updated", syncCart);
    }, []);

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

    // 3. Cart Actions
    const updateCart = (newCart: CartItem[]): void => {
        setCart(newCart);
        localStorage.setItem("cart", JSON.stringify(newCart));
        // Dispatch event to notify other components
        window.dispatchEvent(new Event("cart-updated"));
    };

    const increaseQty = (id: number): void => {
        updateCart(cart.map((item: CartItem) => 
            item.id === id ? { ...item, qty: item.qty + 1 } : item
        ));
    };

    const decreaseQty = (id: number): void => {
        updateCart(
            cart.map((item: CartItem) => 
                item.id === id ? { ...item, qty: item.qty - 1 } : item
            ).filter((item: CartItem) => item.qty > 0)
        );
    };

    const removeItem = (id: number): void => {
        updateCart(cart.filter((item: CartItem) => item.id !== id));
    };

    // 4. Calculations
    const total: number = cart.reduce((sum: number, item: CartItem) => sum + item.price * item.qty, 0);
    const donationTarget: number = 3000;
    const meals: number = Math.floor(total / donationTarget);
    const progress: number = Math.min((total / donationTarget) * 100, 100);

    return (
        <div className="bg-gray-100 min-h-screen text-black flex flex-col">
            {/* ================= NAVBAR ================= */}
            <nav className="bg-white shadow-md sticky top-0 z-50">
                <div className="max-w-7xl mx-auto px-6 py-4 flex justify-between items-center">
                    <Link href="/" className="text-xl font-bold">KindPlate</Link>

                    {/* Desktop Navigation - Hidden on mobile */}
                    <div className="hidden md:flex gap-8 font-medium">
                        <Link href="/">Home</Link>
                        <a href="/about">About</a>
                        <Link href="/contact">Contact</Link>
                    </div>

                    <div className="flex gap-4 items-center">
                        {/* CART ICON */}
                        <div className="relative cursor-pointer" onClick={() => setShowCart(true)}>
                            🛒
                            {cart.length > 0 && (
                                <span className="absolute -top-2 -right-2 bg-black text-white text-[10px] px-1.5 rounded-full font-bold">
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
                        <Link href="/" className="hover:text-gray-600 transition" onClick={() => setIsMobileMenuOpen(false)}>Home</Link>
                        <a href="/about" className="hover:text-gray-600 transition" onClick={() => setIsMobileMenuOpen(false)}>About</a>
                        <Link href="/contact" className="hover:text-gray-600 transition" onClick={() => setIsMobileMenuOpen(false)}>Contact</Link>
                    </div>
                </div>
            </nav>

            {/* PAGE CONTENT */}
            <main className="flex-1">{children}</main>

            {/* ================= CART SIDEBAR (RESPONSIVE) ================= */}
            {showCart && (
                <div className="fixed inset-0 z-[100] flex">
                    {/* OVERLAY */}
                    <div className="bg-black/50 w-full" onClick={() => setShowCart(false)} />

                    {/* PANEL - Responsive width */}
                    <div className="w-full md:w-[28rem] lg:w-[30rem] bg-white p-6 shadow-2xl flex flex-col h-full">
                        <div className="flex justify-between items-center mb-6 border-b pb-4">
                            <h2 className="text-xl font-bold">Your Cart</h2>
                            <button onClick={() => setShowCart(false)} className="text-2xl hover:text-gray-500">✕</button>
                        </div>

                        <div className="flex-1 overflow-y-auto">
                            {cart.length === 0 ? (
                                <p className="text-gray-500 text-center mt-10">No items in cart</p>
                            ) : (
                                cart.map((item: CartItem) => (
                                    <div key={item.id} className="flex gap-4 mb-4 border-b pb-4">
                                        <img 
                                            src={item.image} 
                                            className="w-16 h-16 md:w-20 md:h-20 rounded-lg object-cover" 
                                            alt={item.name} 
                                        />
                                        <div className="flex-1">
                                            <h3 className="font-semibold text-gray-800 text-sm md:text-base">{item.name}</h3>
                                            <p className="text-sm text-gray-600 font-medium">Rs. {item.price}</p>
                                            <div className="flex items-center gap-3 mt-2">
                                                <button 
                                                    onClick={() => decreaseQty(item.id)} 
                                                    className="w-7 h-7 md:w-8 md:h-8 flex items-center justify-center bg-gray-100 rounded-full font-bold hover:bg-gray-200"
                                                >
                                                    -
                                                </button>
                                                <span className="font-semibold">{item.qty}</span>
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

                        {/* DONATION & TOTAL FOOTER */}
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
                                    <span className="text-2xl font-bold">Rs. {total.toLocaleString()}</span>
                                </div>

                                <button
                                    onClick={() => { 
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

            {/* FOOTER - Responsive */}
            <footer className="bg-black text-white mt-auto">
                <div className="max-w-7xl mx-auto px-6 py-10 grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-8 text-center md:text-left">
                    <div>
                        <h2 className="font-bold text-lg mb-3">KindPlate</h2>
                        <p className="text-gray-400 text-sm">Order food and help someone in need.</p>
                    </div>
                    <div>
                        <h3 className="font-semibold mb-3">Quick Links</h3>
                        <ul className="text-gray-400 space-y-1 text-sm">
                            <li><a href="/" className="hover:text-white transition">Home</a></li>
                            <li><a href="/about" className="hover:text-white transition">About</a></li>
                            <li><a href="/contact" className="hover:text-white transition">Contact</a></li>
                        </ul>
                    </div>
                    <div className="sm:col-span-2 md:col-span-1">
                        <h3 className="font-semibold mb-3">Contact</h3>
                        <p className="text-gray-400 text-sm">info@kindplate.com</p>
                    </div>
                </div>
                <div className="text-center pb-4 text-gray-500 text-xs">© 2026 KindPlate. All rights reserved.</div>
            </footer>
        </div>
    );
}