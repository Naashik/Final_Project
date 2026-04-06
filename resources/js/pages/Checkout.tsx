import { useEffect, useState } from "react";
import PublicLayout from "@/layouts/PublicLayout";

export default function Checkout() {
  const [cart, setCart] = useState([]);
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

  const [errors, setErrors] = useState({});
  const [orderId] = useState(
    Math.floor(100000 + Math.random() * 900000)
  );

  useEffect(() => {
    const savedCart = JSON.parse(localStorage.getItem("cart")) || [];
    setCart(savedCart);
  }, []);

  // CALCULATIONS
  const subtotal = cart.reduce(
    (sum, item) => sum + item.price * item.qty,
    0
  );

  const delivery = subtotal > 0 ? 200 : 0;
  const tax = subtotal * 0.05;
  const total = subtotal + delivery + tax;
  const meals = Math.floor(subtotal / 1000);

  // INPUT HANDLER
  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  // VALIDATION
const validate = () => {
  let e = {};

  if (!form.name.trim()) e.name = "Full name is required";
  if (!form.phone.trim()) e.phone = "Phone number is required";
  if (!form.email.trim()) e.email = "Email is required";
  if (!form.address.trim()) e.address = "Address is required";
  if (!form.city.trim()) e.city = "City is required";

  
  return e;
};

  // COD ORDER
  const placeOrder = () => {
    const validationErrors = validate();

    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    if (cart.length === 0) {
      alert("Cart is empty");
      return;
    }

    setErrors({});
    setSuccess(true);
    localStorage.removeItem("cart");
  };

  // CARD PAYMENT
  const handleCardPayment = () => {
    if (card.number !== "4242424242424242") {
      alert("Use test card number 4242");
      return;
    }

    if (!card.expiry || !card.cvv) {
      alert("Fill all card details");
      return;
    }

    setProcessing(true);

    setTimeout(() => {
      setProcessing(false);
      setShowCardModal(false);
      setSuccess(true);
      localStorage.removeItem("cart");
    }, 2000);
  };

  return (
    <div className="max-w-7xl mx-auto p-6 grid md:grid-cols-2 gap-8">

      {/* LEFT — FORM */}
     <div className="bg-white p-6 rounded-2xl shadow">
  <h2 className="text-xl font-semibold mb-6">Delivery Details</h2>

  <div className="space-y-4">

    {/* NAME */}
    <div>
      <input
        name="name"
        placeholder="Full Name"
        onChange={handleChange}
        className={`w-full border p-3 rounded-lg ${
          errors.name ? "border-red-500" : ""
        }`}
      />
      {errors.name && (
        <p className="text-red-500 text-sm">{errors.name}</p>
      )}
    </div>

    {/* PHONE */}
    <div>
      <input
        name="phone"
        placeholder="Phone Number"
        onChange={handleChange}
        className={`w-full border p-3 rounded-lg ${
          errors.phone ? "border-red-500" : ""
        }`}
      />
      {errors.phone && (
        <p className="text-red-500 text-sm">{errors.phone}</p>
      )}
    </div>

    {/* EMAIL */}
    <div>
      <input
        name="email"
        placeholder="Email Address"
        onChange={handleChange}
        className={`w-full border p-3 rounded-lg ${
          errors.email ? "border-red-500" : ""
        }`}
      />
      {errors.email && (
        <p className="text-red-500 text-sm">{errors.email}</p>
      )}
    </div>

    {/* ADDRESS */}
    <div>
      <input
        name="address"
        placeholder="Street Address"
        onChange={handleChange}
        className={`w-full border p-3 rounded-lg ${
          errors.address ? "border-red-500" : ""
        }`}
      />
      {errors.address && (
        <p className="text-red-500 text-sm">{errors.address}</p>
      )}
    </div>

    {/* CITY + POSTAL */}
    <div className="grid grid-cols-2 gap-4">
      <div>
        <input
          name="city"
          placeholder="City"
          onChange={handleChange}
          className={`border p-3 rounded-lg w-full ${
            errors.city ? "border-red-500" : ""
          }`}
        />
        {errors.city && (
          <p className="text-red-500 text-sm">{errors.city}</p>
        )}
      </div>

     <div>
  <input
    name="postal"
    placeholder="Postal Code"
    onChange={handleChange}
    className={`border p-3 rounded-lg w-full ${
      errors.postal ? "border-red-500" : ""
    }`}
  />
  {errors.postal && (
    <p className="text-red-500 text-sm">{errors.postal}</p>
  )}
</div>
    </div>

    {/* NOTES */}
    <textarea
      name="notes"
      placeholder="Notes"
      onChange={handleChange}
      className="w-full border p-3 rounded-lg"
    ></textarea>

    {/* PAYMENT */}
    <div>
      <h3 className="font-semibold mb-2">Payment Method</h3>

      <label className="block mb-2">
        <input
          type="radio"
          name="payment"
          value="cod"
          checked={form.payment === "cod"}
          onChange={handleChange}
        />
        Cash on Delivery
      </label>

      <label className="block">
        <input
          type="radio"
          name="payment"
          value="card"
          checked={form.payment === "card"}
          onChange={handleChange}
        />
        Card Payment
      </label>
    </div>

  </div>
</div>


      {/* RIGHT — SUMMARY */}
      <div className="bg-white p-6 rounded-2xl shadow">
        <h2 className="text-xl font-semibold mb-6">Your Order</h2>

        {cart.map((item) => (
          <div key={item.id} className="flex justify-between border-b pb-2">
            <span>{item.name} x {item.qty}</span>
            <span>Rs. {item.price * item.qty}</span>
          </div>
        ))}

        <hr className="my-4" />

        <div className="space-y-2 text-sm">
          <div className="flex justify-between">
            <span>Subtotal</span>
            <span>Rs. {subtotal}</span>
          </div>

          <div className="flex justify-between">
            <span>Delivery</span>
            <span>Rs. {delivery}</span>
          </div>

          <div className="flex justify-between">
            <span>Tax</span>
            <span>Rs. {tax.toFixed(2)}</span>
          </div>
        </div>

        <hr className="my-4" />

        <div className="flex justify-between font-bold text-lg">
          <span>Total</span>
          <span>Rs. {total.toFixed(2)}</span>
        </div>

        <div className="mt-4 text-green-600 font-semibold">
          🎉 Meals Contributed: {meals}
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
    setShowCardModal(true); // 👉 only for card
  } else {
    placeOrder(); // 👉 COD goes directly
  }
}}
          className="w-full mt-6 bg-black text-white py-3 rounded-full"
        >
          Place Order
        </button>
      </div>


      {/* CARD MODAL */}
      {showCardModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">

          <div className="bg-white p-6 rounded-2xl w-96">

            <h2 className="text-lg font-semibold mb-4">Card Payment</h2>

            <select
              className="w-full border p-2 mb-3 rounded"
              onChange={(e) => setCard({ ...card, type: e.target.value })}
            >
              <option value="visa">Visa / Mastercard</option>
              <option value="amex">American Express</option>
            </select>

            <input
              placeholder="Card Number (4242)"
              className="w-full border p-2 mb-3 rounded"
              onChange={(e) => setCard({ ...card, number: e.target.value })}
            />

            <input
              placeholder="Expiry (MM/YY)"
              className="w-full border p-2 mb-3 rounded"
              onChange={(e) => setCard({ ...card, expiry: e.target.value })}
            />

            <input
              placeholder="CVV"
              className="w-full border p-2 mb-3 rounded"
              onChange={(e) => setCard({ ...card, cvv: e.target.value })}
            />

            <button
              onClick={handleCardPayment}
              className="w-full bg-black text-white py-2 rounded"
            >
              {processing ? "Processing..." : "Pay & Place Order"}
            </button>

          </div>

        </div>
      )}


      {/* RECEIPT */}
{success && (
  <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">

    <div className="bg-white w-full max-w-md p-6 rounded-2xl">

      {/* TOP TITLE */}
      <div className="text-center mb-4">
        <h2 className="text-green-600 font-bold text-lg">
          Order Placed Successfully
        </h2>
      </div>

      {/* HEADER */}
      <div className="text-center border-b pb-4 mb-4">
        <h1 className="font-bold text-xl">KindPlate</h1>
        <p>No 131, 1st Street, Kandy</p>
        <p className="text-xs mt-2">Order ID: #{orderId}</p>
      </div>

      {/* CUSTOMER */}
      <div className="text-sm mb-4">
        <p>Name: {form.name}</p>
        <p>Phone: {form.phone}</p>
        <p>Payment: {form.payment}</p>
      </div>

      <hr className="my-3" />

      {/* ITEMS */}
      {cart.map((item) => (
        <div key={item.id} className="flex justify-between text-sm">
          <span>{item.name} x {item.qty}</span>
          <span>Rs. {item.price * item.qty}</span>
        </div>
      ))}

      <hr className="my-3" />

      {/* BREAKDOWN */}
      <div className="text-sm space-y-1">

        <div className="flex justify-between">
          <span>Subtotal</span>
          <span>Rs. {subtotal}</span>
        </div>

        <div className="flex justify-between">
          <span>Delivery</span>
          <span>Rs. {delivery}</span>
        </div>

        <div className="flex justify-between">
          <span>Tax</span>
          <span>Rs. {tax.toFixed(2)}</span>
        </div>

        <hr className="my-2" />

        <div className="flex justify-between font-bold text-base">
          <span>Total</span>
          <span>Rs. {total.toFixed(2)}</span>
        </div>

      </div>

      {/* MEALS */}
      <p className="text-center text-green-600 mt-4 font-semibold">
        🎉 Meals Contributed: {meals}
      </p>

      {/* BUTTON */}
      <button
        onClick={() => window.location.href = "/shop"}
        className="w-full mt-6 bg-black text-white py-2 rounded"
      >
        Back to Shop
      </button>

    </div>

  </div>
)}

    </div>
  );
}

Checkout.layout = (page) => <PublicLayout>{page}</PublicLayout>;