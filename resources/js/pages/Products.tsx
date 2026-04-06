import { Head, router } from '@inertiajs/react';
import { useState } from 'react';
import { products } from '@/routes';

export default function Products({ products: items = [] }: any) {
    const [form, setForm] = useState({
        name: '',
        price: '',
        description: '',
        image: null as any,
    });

    const handleChange = (e: any) => {
        setForm({ ...form, [e.target.name]: e.target.value });
    };

    const handleFileChange = (e: any) => {
        setForm({ ...form, image: e.target.files[0] });
    };

    const addProduct = () => {
        if (!form.name || !form.price || !form.description || !form.image) {
            alert('All fields required');
            return;
        }

        const data = new FormData();
        data.append('name', form.name);
        data.append('price', form.price);
        data.append('description', form.description);
        data.append('image', form.image);

        router.post('/products', data, {
            forceFormData: true,
            onSuccess: () => {
                setForm({
                    name: '',
                    price: '',
                    description: '',
                    image: null,
                });
            },
        });
    };

    return (
        <>
            <Head title="Products" />

            <div className="p-6 space-y-6 text-black">

                {/* ADD PRODUCT FORM */}
                <div className="bg-white p-6 rounded-xl shadow">
                    <h2 className="text-xl font-bold mb-4">
                        Add Food Item
                    </h2>

                    <div className="grid md:grid-cols-2 gap-4">

                        <input
                            name="name"
                            placeholder="Food Name"
                            value={form.name}
                            onChange={handleChange}
                            className="border p-3 rounded-lg"
                        />

                        <input
                            name="price"
                            placeholder="Price"
                            value={form.price}
                            onChange={handleChange}
                            className="border p-3 rounded-lg"
                        />

                        {/* ✅ FILE INPUT */}
                        <input
                            type="file"
                            onChange={handleFileChange}
                            className="border p-3 rounded-lg col-span-2"
                        />

                        <textarea
                            name="description"
                            placeholder="Description"
                            value={form.description}
                            onChange={handleChange}
                            className="border p-3 rounded-lg col-span-2"
                        ></textarea>

                    </div>

                    <button
                        onClick={addProduct}
                        className="mt-4 bg-black text-white px-6 py-2 rounded-lg"
                    >
                        Add Product
                    </button>
                </div>

                {/* PRODUCT LIST FROM DATABASE */}
                <div className="bg-white p-6 rounded-xl shadow">
                    <h2 className="text-xl font-bold mb-4">
                        Food List
                    </h2>

                    {items.length === 0 && (
                        <p className="text-gray-500">No items added yet</p>
                    )}

                    <div className="grid md:grid-cols-3 gap-6">
                        {items.map((item: any) => (
                            <div key={item.id} className="border rounded-lg p-4">

                                <img
                                    src={`/storage/${item.image}`}
                                    className="w-full h-40 object-cover rounded mb-3"
                                />

                                <h3 className="font-semibold">
                                    {item.name}
                                </h3>

                                <p className="text-gray-700 text-sm mb-1">
                                    {item.description}
                                </p>

                                <p className="font-semibold">
                                    Rs. {item.price}
                                </p>

                            </div>
                        ))}
                    </div>
                </div>

            </div>
        </>
    );
}

Products.layout = {
    breadcrumbs: [
        {
            title: 'Products',
            href: products(),
        },
    ],
};