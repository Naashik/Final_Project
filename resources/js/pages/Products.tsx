import { Head, router } from '@inertiajs/react';
import { useState } from 'react';

export default function Products({ products: items = [] }: any) {

    const [form, setForm] = useState({
        id: null as any,
        name: '',
        price: '',
        description: '',
        image: null as File | null,
    });

    const [isEditing, setIsEditing] = useState(false);
    const [showModal, setShowModal] = useState(false);
    const [search, setSearch] = useState('');

    const handleChange = (e: any) => {
        setForm({ ...form, [e.target.name]: e.target.value });
    };

    const handleFileChange = (e: any) => {
        setForm({ ...form, image: e.target.files[0] });
    };

    const openAddModal = () => {
        resetForm();
        setIsEditing(false);
        setShowModal(true);
    };

    const editProduct = (item: any) => {
        setForm({
            id: item.id,
            name: item.name,
            price: item.price,
            description: item.description,
            image: null,
        });
        setIsEditing(true);
        setShowModal(true);
    };

    const saveProduct = () => {

        if (!form.name || !form.price || !form.description) {
            alert('All fields required');
            return;
        }

        const data = new FormData();
        data.append('name', form.name);
        data.append('price', form.price);
        data.append('description', form.description);

        if (form.image) data.append('image', form.image);

        if (isEditing) {
            data.append('_method', 'PUT');

            router.post(`/products/${form.id}`, data, {
                forceFormData: true,
                onSuccess: () => {
                    resetForm();
                    setShowModal(false);
                },
            });
        } else {
            router.post('/products', data, {
                forceFormData: true,
                onSuccess: () => {
                    resetForm();
                    setShowModal(false);
                },
            });
        }
    };

    const resetForm = () => {
        setForm({
            id: null,
            name: '',
            price: '',
            description: '',
            image: null,
        });
        setIsEditing(false);
    };

    const deleteProduct = (id: number) => {
        if (!confirm('Delete this product?')) return;

        router.delete(`/products/${id}`, {
            preserveScroll: true,
        });
    };

    const filteredItems = items.filter((item: any) =>
        item.name.toLowerCase().includes(search.toLowerCase())
    );

    return (
        <>
            <Head title="Products" />

            <div className="bg-black min-h-screen text-white p-6">

                <div className="max-w-6xl mx-auto space-y-6">

                    {/* ================= TOP BAR ================= */}
                    <div className="bg-gray-900 border border-gray-800 rounded-2xl p-4 space-y-4">

                        <input
                            type="text"
                            placeholder="Search food items..."
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            className="w-full bg-gray-800 border border-gray-700 rounded-xl p-3 text-white outline-none"
                        />

                        <button
                            onClick={openAddModal}
                            className="bg-white text-black px-4 py-2 rounded-xl font-semibold"
                        >
                            ➕ Add Food Item
                        </button>

                    </div>

                    {/* ================= TABLE VIEW ================= */}
                    <div className="bg-gray-900 border border-gray-800 rounded-2xl overflow-hidden">

                        <table className="w-full text-left">

                            <thead className="bg-gray-800 text-gray-300 text-sm">
                                <tr>
                                    <th className="p-3">Image</th>
                                    <th className="p-3">Name</th>
                                    <th className="p-3">Description</th>
                                    <th className="p-3">Price</th>
                                    <th className="p-3 text-right">Actions</th>
                                </tr>
                            </thead>

                            <tbody>

                                {filteredItems.map((item: any) => (
                                    <tr
                                        key={item.id}
                                        className="border-t border-gray-800 hover:bg-gray-800 transition"
                                    >

                                        <td className="p-3">
                                            <img
                                                src={`/storage/${item.image}`}
                                                className="w-12 h-12 rounded-lg object-cover"
                                            />
                                        </td>

                                        <td className="p-3 font-semibold">
                                            {item.name}
                                        </td>

                                        <td className="p-3 text-gray-400 text-sm">
                                            {item.description}
                                        </td>

                                        <td className="p-3 text-green-400 font-bold">
                                            Rs. {item.price}
                                        </td>

                                        <td className="p-3 text-right space-x-2">

                                            <button
                                                onClick={() => editProduct(item)}
                                                className="bg-blue-600 px-3 py-1 rounded-lg text-sm"
                                            >
                                                Edit
                                            </button>

                                            <button
                                                onClick={() => deleteProduct(item.id)}
                                                className="bg-red-600 px-3 py-1 rounded-lg text-sm"
                                            >
                                                Delete
                                            </button>

                                        </td>

                                    </tr>
                                ))}

                            </tbody>

                        </table>

                    </div>

                </div>
            </div>

            {/* ================= MODAL ================= */}
            {showModal && (
                <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50">

                    <div className="bg-gray-900 border border-gray-800 rounded-2xl p-6 w-full max-w-lg space-y-4">

                        <h2 className="text-xl font-bold">
                            {isEditing ? '✏️ Edit Food Item' : '➕ Add Food Item'}
                        </h2>

                        <input
                            name="name"
                            placeholder="Food Name"
                            value={form.name}
                            onChange={handleChange}
                            className="w-full bg-gray-800 border border-gray-700 p-3 rounded-xl"
                        />

                        <input
                            name="price"
                            placeholder="Price"
                            value={form.price}
                            onChange={handleChange}
                            className="w-full bg-gray-800 border border-gray-700 p-3 rounded-xl"
                        />

                        <input
                            type="file"
                            onChange={handleFileChange}
                            className="w-full bg-gray-800 border border-gray-700 p-3 rounded-xl"
                        />

                        <textarea
                            name="description"
                            placeholder="Description"
                            value={form.description}
                            onChange={handleChange}
                            className="w-full bg-gray-800 border border-gray-700 p-3 rounded-xl"
                        />

                        <div className="flex gap-3 justify-end">

                            <button
                                onClick={() => setShowModal(false)}
                                className="bg-gray-700 px-4 py-2 rounded-xl"
                            >
                                Cancel
                            </button>

                            <button
                                onClick={saveProduct}
                                className="bg-white text-black px-4 py-2 rounded-xl font-semibold"
                            >
                                {isEditing ? 'Update' : 'Save'}
                            </button>

                        </div>

                    </div>

                </div>
            )}
        </>
    );
}