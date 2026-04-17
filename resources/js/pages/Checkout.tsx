import { useEffect, useState } from "react";
import PublicLayout from "@/layouts/PublicLayout";
import axios from "axios";
import { Head } from "@inertiajs/react";

interface CartItem {
    id: number;
    name: string;
    price: number;
    qty: number;
}

interface CheckoutForm {
    name: string;
    phone: string;
    email: string;
    address: string;
    city: string;
    postal: string;
    notes: string;
    payment: "cod" | "card";
}

export default function Checkout() {
  const [cart, setCart] = useState<CartItem[]>([]);
  const [success, setSuccess] = useState(false);
  const [showCardModal, setShowCardModal] = useState(false);
  const [processing, setProcessing] = useState(false);

  const [form, setForm] = useState({
    name: "",
    phone: "",
    email: "",
    address: "",
    city: "",
    postal: "",
    notes: "",
    payment: "cod",
  });

  const [card, setCard] = useState({
    type: "visa",
    number: "",
    expiry: "",
    cvv: "",
  });

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [orderNumber, setOrderNumber] = useState("");

  useEffect(() => {
    const savedCart = JSON.parse(localStorage.getItem("cart") || "[]");
    setCart(savedCart);
  }, []);

  // ==========================================
  // CALCULATIONS & CONTRIBUTION LOGIC
  // ==========================================
  const subtotal = cart.reduce(
    (sum, item) => sum + item.price * item.qty,
    0
  );

  // No Tax, No Delivery as requested
  const total = subtotal;

  // Meal Logic (Milestone every Rs. 3000)
  const MEAL_TARGET = 3000; 
  const meals = Math.floor(subtotal / MEAL_TARGET);
  const nextGoal = (meals + 1) * MEAL_TARGET;
  const remainingForNext = nextGoal - subtotal;
  const progress = Math.min((subtotal % MEAL_TARGET) / MEAL_TARGET * 100, 100);

  // INPUT HANDLER
  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  // VALIDATION
  const validate = () => {
    let e: Record<string, string> = {};
    if (!form.name.trim()) e.name = "Full name is required";
    if (!form.phone.trim()) e.phone = "Phone number is required";
    if (!form.email.trim()) e.email = "Email is required";
    if (!form.address.trim()) e.address = "Address is required";
    if (!form.city.trim()) e.city = "City is required";
    return e;
  };

  // COD ORDER
  const placeOrder = async () => {
    const validationErrors = validate();

    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    if (cart.length === 0) {
      alert("Cart is empty");
      return;
    }

    try {
      const res = await axios.post("/orders", {
        ...form,
        cart,
        total,
        payment: "cod",
      });

      setOrderNumber(res.data.order_number);
      setSuccess(true);
      localStorage.removeItem("cart");
    } catch (err) {
      console.error(err);
      alert("Order failed");
    }
  };

  // CARD PAYMENT
 const handleCardPayment = async () => {
    // Strip spaces to get just the 16 digits
    const cleanNumber = card.number.replace(/\s/g, "");

    if (cleanNumber !== "4242424242424242") {
        alert("Use test card number 4242 4242 4242 4242");
        return;
    }
    if (!card.expiry || !card.cvv) {
      alert("Fill all card details");
      return;
    }

    setProcessing(true);

    try {
      const res = await axios.post("/orders", {
        ...form,
        cart,
        total,
        payment: "card",
      });

      setOrderNumber(res.data.order_number);
      setProcessing(false);
      setShowCardModal(false);
      setSuccess(true);
      localStorage.removeItem("cart");
    } catch (error) {
      console.error(error);
      alert("Payment failed");
      setProcessing(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto p-6 grid md:grid-cols-2 gap-8">
      <Head title="Checkout" />

      {/* LEFT — DELIVERY FORM */}
      <div className="bg-white p-6 rounded-2xl shadow">
        <h2 className="text-xl font-semibold mb-6">Delivery Details</h2>

        <div className="space-y-4">
          <div>
            <input
              name="name"
              placeholder="Full Name"
              onChange={handleChange}
              className={`w-full border p-3 rounded-lg ${errors.name ? "border-red-500" : ""}`}
            />
            {errors.name && <p className="text-red-500 text-sm">{errors.name}</p>}
          </div>

          <div>
            <input
              name="phone"
              placeholder="Phone Number"
              onChange={handleChange}
              className={`w-full border p-3 rounded-lg ${errors.phone ? "border-red-500" : ""}`}
            />
            {errors.phone && <p className="text-red-500 text-sm">{errors.phone}</p>}
          </div>

          <div>
            <input
              name="email"
              placeholder="Email Address"
              onChange={handleChange}
              className={`w-full border p-3 rounded-lg ${errors.email ? "border-red-500" : ""}`}
            />
            {errors.email && <p className="text-red-500 text-sm">{errors.email}</p>}
          </div>

          <div>
            <input
              name="address"
              placeholder="Street Address"
              onChange={handleChange}
              className={`w-full border p-3 rounded-lg ${errors.address ? "border-red-500" : ""}`}
            />
            {errors.address && <p className="text-red-500 text-sm">{errors.address}</p>}
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <input
                name="city"
                placeholder="City"
                onChange={handleChange}
                className={`border p-3 rounded-lg w-full ${errors.city ? "border-red-500" : ""}`}
              />
              {errors.city && <p className="text-red-500 text-sm">{errors.city}</p>}
            </div>

            <div>
              <input
                name="postal"
                placeholder="Postal Code"
                onChange={handleChange}
                className={`border p-3 rounded-lg w-full ${errors.postal ? "border-red-500" : ""}`}
              />
              {errors.postal && <p className="text-red-500 text-sm">{errors.postal}</p>}
            </div>
          </div>

          <textarea
            name="notes"
            placeholder="Notes (Optional)"
            onChange={handleChange}
            className="w-full border p-3 rounded-lg"
          ></textarea>

          <div className="pt-4 border-t">
            <h3 className="font-semibold mb-3">Payment Method</h3>
            <div className="flex gap-6">
                <label className="flex items-center cursor-pointer">
                    <input
                        type="radio"
                        name="payment"
                        value="cod"
                        checked={form.payment === "cod"}
                        onChange={handleChange}
                        className="mr-2 w-4 h-4 accent-black"
                    />
                    Cash on Delivery
                </label>

                <label className="flex items-center cursor-pointer">
                    <input
                        type="radio"
                        name="payment"
                        value="card"
                        checked={form.payment === "card"}
                        onChange={handleChange}
                        className="mr-2 w-4 h-4 accent-black"
                    />
                    Card Payment
                </label>
            </div>
          </div>
        </div>
      </div>

      {/* RIGHT — SUMMARY & CONTRIBUTION */}
      <div className="bg-white p-6 rounded-2xl shadow h-fit">
        <h2 className="text-xl font-semibold mb-6">Your Order</h2>

        <div className="max-h-60 overflow-y-auto space-y-3 mb-6">
          {cart.map((item) => (
            <div key={item.id} className="flex justify-between border-b pb-2">
              <span className="text-gray-700">{item.name} x {item.qty}</span>
              <span className="font-medium">Rs. {item.price * item.qty}</span>
            </div>
          ))}
        </div>

        <div className="space-y-3 mb-6">
          <div className="flex justify-between font-bold text-xl pt-2 border-t">
            <span>Total</span>
            <span>Rs. {total.toLocaleString()}</span>
          </div>
        </div>

        {/* CONTRIBUTION SECTION - ONLY ON CHECKOUT PAGE */}
        <div className="p-5 bg-green-50 rounded-2xl border border-green-100 mb-6">
          <div className="flex justify-between text-sm mb-2 font-bold text-green-800">
            <span>Kindness Milestone</span>
            <span>{Math.round(progress)}%</span>
          </div>
          
          <div className="w-full bg-green-200 h-3 rounded-full overflow-hidden mb-3">
            <div
              className="bg-green-600 h-full transition-all duration-700"
              style={{ width: `${progress}%` }}
            />
          </div>

          <div className="space-y-1 text-center">
            <p className="text-green-700 font-bold">
               🎉 This order provides {meals} meals!
            </p>
            <p className="text-xs text-green-600 italic font-medium">
                Add Rs. {remainingForNext.toLocaleString()} more to provide another meal ❤️
            </p>
          </div>
        </div>

        <button
          onClick={() => {
            const validationErrors = validate();
            if (Object.keys(validationErrors).length > 0) {
              setErrors(validationErrors);
              return;
            }
            if (cart.length === 0) {
              alert("Cart is empty");
              return;
            }
            if (form.payment === "card") {
              setShowCardModal(true);
            } else {
              placeOrder();
            }
          }}
          className="w-full bg-black text-white py-4 rounded-full font-bold hover:bg-gray-800 transition shadow-lg"
        >
          {form.payment === 'card' ? 'Pay & Place Order' : 'Confirm Order'}
        </button>


        <p className="mt-3 text-sm text-center font-bold text-gray-700">
  Note: If you want to track your order, sign up with the email used in your order.{" "}
  <a
    href="http://myapp.test/register"
    className="text-blue-600 underline"
  ><br/>
    Sign up here
  </a>
</p>
      </div>

      {/* CARD MODAL */}
      {showCardModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white p-6 rounded-2xl w-full max-w-md shadow-2xl">
            <h2 className="text-xl font-bold mb-4 text-center">Card Payment</h2>
            <div className="space-y-4">
              <select
                className="w-full border p-3 rounded-lg bg-gray-50"
                onChange={(e) => setCard({ ...card, type: e.target.value })}
              >
                <option value="visa">Visa / Mastercard</option>
                <option value="amex">American Express</option>
              </select>

              <input
    type="text"
    placeholder="Card Number (4242 4242 4242 4242)"
    className="w-full border p-3 rounded-lg"
    maxLength={19} // 16 digits + 3 spaces
    value={card.number} // Controls the input display
    onChange={(e) => {
        // Remove all non-digits first
        const rawValue = e.target.value.replace(/\D/g, "");
        // Add a space after every 4 digits
        const formattedValue = rawValue.replace(/(\d{4})(?=\d)/g, "$1 ").trim();
        setCard({ ...card, number: formattedValue });
    }}
/>

              <div className="grid grid-cols-2 gap-4">
                <input
                  placeholder="MM/YY"
                  className="w-full border p-3 rounded-lg"
                  onChange={(e) => setCard({ ...card, expiry: e.target.value })}
                />
                <input
                  placeholder="CVV"
                  className="w-full border p-3 rounded-lg"
                  maxLength={3}
                  onChange={(e) => setCard({ ...card, cvv: e.target.value })}
                />
              </div>

              <div className="flex gap-3 pt-2">
                <button
                  onClick={() => setShowCardModal(false)}
                  className="flex-1 bg-gray-100 py-3 rounded-xl font-semibold"
                >
                  Cancel
                </button>
                <button
                  onClick={handleCardPayment}
                  disabled={processing}
                  className="flex-1 bg-black text-white py-3 rounded-xl font-semibold disabled:bg-gray-600"
                >
                  {processing ? "Processing..." : "Pay Now"}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* CLEAN RECEIPT MODAL (IMPROVED SIZE) */}
{success && (
  <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">

    {/* CARD */}
    <div className="bg-white w-full max-w-sm max-h-[85vh] overflow-y-auto p-5 rounded-2xl shadow-2xl">

      {/* HEADER */}
      <div className="text-center mb-5">
        <div className="w-10 h-10 bg-green-100 text-green-600 rounded-full flex items-center justify-center mx-auto mb-2 text-lg">
          ✓
        </div>

        <h2 className="font-bold text-lg">Order Received!</h2>
        <p className="text-gray-500 text-xs font-mono mt-1">
          ID: {orderNumber}
        </p>
      </div>

      {/* BRAND */}
      <div className="text-center border-b pb-3 mb-4">
        <h1 className="font-bold text-xl">KindPlate</h1>
        <p className="text-xs text-gray-500">No 131, 1st Street, Kandy</p>

        <p className="text-[10px] font-mono mt-2 bg-gray-50 py-1 px-2 rounded inline-block">
          Order ID: {orderNumber}
        </p>
      </div>

      {/* CUSTOMER INFO */}
      <div className="text-xs mb-4 space-y-1">
        <p><span className="text-gray-400">Name:</span> {form.name}</p>
        <p><span className="text-gray-400">Phone:</span> {form.phone}</p>
        <p><span className="text-gray-400">Payment:</span> {form.payment.toUpperCase()}</p>
      </div>

      <hr className="my-3 border-dashed" />

      {/* ITEMS */}
      <div className="space-y-2 mb-3">
        {cart.map((item) => (
          <div key={item.id} className="flex justify-between text-xs">
            <span>{item.name} x {item.qty}</span>
            <span className="font-medium">
              Rs. {item.price * item.qty}
            </span>
          </div>
        ))}
      </div>

      <hr className="my-3 border-dashed" />

      {/* TOTAL */}
      <div className="text-xs space-y-1 mb-3">
        <div className="flex justify-between font-bold text-sm pt-1 border-t">
          <span>Total</span>
          <span>Rs. {total.toLocaleString()}</span>
        </div>
      </div>

      {/* MEALS */}
      <div className="bg-green-50 p-3 rounded-xl text-center border border-green-100 mb-5">
        <p className="text-green-700 font-bold text-sm">
          🎉 Meals Contributed: {meals}
        </p>

        <p className="text-[11px] text-green-600 mt-1">
          {subtotal < MEAL_TARGET
            ? `Add Rs. ${remainingForNext} next time ❤️`
            : `You helped ${meals} people ❤️`}
        </p>
      </div>

      {/* BUTTON */}
      <button
        onClick={() => (window.location.href = "/")}
        className="w-full bg-black text-white py-2.5 rounded-lg text-sm font-semibold hover:bg-gray-800 transition"
      >
        Back to Shop
      </button>
   <p className="mt-3 text-sm text-center font-bold text-gray-700">
  Note: If you want to track your order, sign up with the email used in your order.{" "}
  <a
    href="http://myapp.test/register"
    className="text-blue-600 underline"
  ><br/>
    Sign up here
  </a>
</p>
    </div>
  </div>
)}
    </div>
  );
}

Checkout.layout = (page: React.ReactNode) => <PublicLayout>{page}</PublicLayout>;