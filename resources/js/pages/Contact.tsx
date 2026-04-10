import { useState } from "react";
import { Head, router } from "@inertiajs/react";
import PublicLayout from "@/layouts/PublicLayout";

export default function Contact() {

    const [form, setForm] = useState({
        name: "",
        email: "",
        message: "",
    });

    const [loading, setLoading] = useState(false);
    const [success, setSuccess] = useState("");

    const handleChange = (e: any) => {
        setForm({
            ...form,
            [e.target.name]: e.target.value,
        });
    };

    const handleSubmit = (e: any) => {
        e.preventDefault();
        setLoading(true);

        router.post("/contact", form, {
            onSuccess: () => {
                setLoading(false);
                setSuccess("Message sent successfully!");
                setForm({ name: "", email: "", message: "" });
            },
            onError: () => {
                setLoading(false);
            },
        });
    };

    return (
        <PublicLayout>
            <div className="bg-gray-100 min-h-screen text-black">

                <Head title="Contact Us" />

                {/* ================= TITLE ================= */}
                <div className="text-center mt-10">
                    <h2 className="text-lg text-gray-500">Contact Us</h2>
                    <h1 className="text-4xl font-bold">KindPlate</h1>
                    <p className="text-gray-600 mt-2">
                        We'd love to hear from you ❤️
                    </p>
                </div>

                {/* ================= CONTENT ================= */}
                <div className="max-w-5xl mx-auto mt-10 grid md:grid-cols-2 gap-8 px-6">

                    {/* INFO */}
                    <div className="bg-white p-6 rounded-2xl shadow">
                        <h2 className="text-xl font-semibold mb-3">Our Location</h2>
                        <p>Kandy, Sri Lanka</p>

                        <h2 className="text-xl font-semibold mt-6 mb-3">Contact</h2>
                        <p>Email: info@kindplate.com</p>
                        <p>Phone: +94 77 123 4567</p>
                    </div>

                    {/* FORM */}
                    <div className="bg-white p-6 rounded-2xl shadow">

                        <form onSubmit={handleSubmit} className="space-y-4">

                            <input
                                type="text"
                                name="name"
                                placeholder="Your Name"
                                value={form.name}
                                onChange={handleChange}
                                required
                                className="w-full border rounded-xl p-3"
                            />

                            <input
                                type="email"
                                name="email"
                                placeholder="Your Email"
                                value={form.email}
                                onChange={handleChange}
                                required
                                className="w-full border rounded-xl p-3"
                            />

                            <textarea
                                name="message"
                                placeholder="Your Message"
                                value={form.message}
                                onChange={handleChange}
                                rows={5}
                                required
                                className="w-full border rounded-xl p-3"
                            />

                            <button
                                type="submit"
                                disabled={loading}
                                className="w-full bg-black text-white py-3 rounded-xl"
                            >
                                {loading ? "Sending..." : "Send Message"}
                            </button>

                            {success && (
                                <p className="text-green-600 text-center">
                                    {success}
                                </p>
                            )}

                        </form>
                    </div>
                </div>

                {/* ================= GOOGLE MAP ================= */}
                <div className="mt-10">
                    <iframe
                        src="https://www.google.com/maps?q=Kandy,Sri%20Lanka&output=embed"
                        className="w-full h-[400px] border-0"
                        loading="lazy"
                    />
                </div>

            </div>
        </PublicLayout>
    );
}