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
    const [errors, setErrors] = useState<Record<string, string>>({});
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [imagePreview, setImagePreview] = useState<string | null>(null);

    // Image validation configuration
    const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5MB (reduced from 8MB for better performance)
    const ALLOWED_IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/jpg', 'image/webp', 'image/gif'];
    const MAX_IMAGE_WIDTH = 2000;
    const MAX_IMAGE_HEIGHT = 2000;

    const handleChange = (e: any) => {
        setForm({ ...form, [e.target.name]: e.target.value });
        // Clear error for this field when user starts typing
        if (errors[e.target.name]) {
            setErrors({ ...errors, [e.target.name]: '' });
        }
    };

    const compressImage = (file: File): Promise<File> => {
        return new Promise((resolve, reject) => {
            const reader = new FileReader();
            reader.readAsDataURL(file);
            reader.onload = (event) => {
                const img = new Image();
                img.src = event.target?.result as string;
                img.onload = () => {
                    let width = img.width;
                    let height = img.height;
                    
                    // Calculate new dimensions while maintaining aspect ratio
                    if (width > MAX_IMAGE_WIDTH || height > MAX_IMAGE_HEIGHT) {
                        if (width > height) {
                            height = (height * MAX_IMAGE_WIDTH) / width;
                            width = MAX_IMAGE_WIDTH;
                        } else {
                            width = (width * MAX_IMAGE_HEIGHT) / height;
                            height = MAX_IMAGE_HEIGHT;
                        }
                    }
                    
                    const canvas = document.createElement('canvas');
                    canvas.width = width;
                    canvas.height = height;
                    const ctx = canvas.getContext('2d');
                    ctx?.drawImage(img, 0, 0, width, height);
                    
                    // Compress to JPEG with 85% quality
                    canvas.toBlob((blob) => {
                        if (blob) {
                            const compressedFile = new File([blob], file.name.replace(/\.[^/.]+$/, '.jpg'), {
                                type: 'image/jpeg',
                                lastModified: Date.now()
                            });
                            resolve(compressedFile);
                        } else {
                            reject(new Error('Compression failed'));
                        }
                    }, 'image/jpeg', 0.85);
                };
                img.onerror = reject;
            };
            reader.onerror = reject;
        });
    };

    const validateImage = async (file: File): Promise<{ valid: boolean; error?: string; compressedFile?: File }> => {
        // Check file size
        if (file.size > MAX_FILE_SIZE) {
            try {
                // Try to compress the image
                const compressedFile = await compressImage(file);
                if (compressedFile.size > MAX_FILE_SIZE) {
                    return {
                        valid: false,
                        error: `Image too large. Please upload an image smaller than ${MAX_FILE_SIZE / (1024 * 1024)}MB`
                    };
                }
                return { valid: true, compressedFile };
            } catch {
                return {
                    valid: false,
                    error: `Image too large. Maximum size is ${MAX_FILE_SIZE / (1024 * 1024)}MB`
                };
            }
        }

        // Check file type
        if (!ALLOWED_IMAGE_TYPES.includes(file.type)) {
            return {
                valid: false,
                error: `Invalid image type. Allowed types: JPEG, PNG, WEBP, GIF`
            };
        }

        return { valid: true };
    };

    const handleFileChange = async (e: any) => {
        const file = e.target.files[0];
        
        if (!file) {
            setForm({ ...form, image: null });
            setImagePreview(null);
            return;
        }

        // Validate image
        const validation = await validateImage(file);
        
        if (!validation.valid) {
            setErrors({ ...errors, image: validation.error || 'Invalid image' });
            setForm({ ...form, image: null });
            setImagePreview(null);
            e.target.value = ''; // Clear the file input
            return;
        }

        // Use compressed file if available
        const finalFile = validation.compressedFile || file;
        
        // Create preview
        const previewUrl = URL.createObjectURL(finalFile);
        setImagePreview(previewUrl);
        
        setForm({ ...form, image: finalFile });
        setErrors({ ...errors, image: '' });
    };

    const validateForm = (): boolean => {
        const newErrors: Record<string, string> = {};

        if (!form.name.trim()) {
            newErrors.name = 'Product name is required';
        } else if (form.name.length < 2) {
            newErrors.name = 'Product name must be at least 2 characters';
        } else if (form.name.length > 100) {
            newErrors.name = 'Product name must be less than 100 characters';
        }

        if (!form.price) {
            newErrors.price = 'Price is required';
        } else if (isNaN(Number(form.price)) || Number(form.price) <= 0) {
            newErrors.price = 'Price must be a positive number';
        } else if (Number(form.price) > 999999) {
            newErrors.price = 'Price is too high';
        }

        if (!form.description.trim()) {
            newErrors.description = 'Description is required';
        } else if (form.description.length < 10) {
            newErrors.description = 'Description must be at least 10 characters';
        } else if (form.description.length > 1000) {
            newErrors.description = 'Description must be less than 1000 characters';
        }

        if (!isEditing && !form.image) {
            newErrors.image = 'Product image is required';
        }

        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const saveProduct = async () => {
        if (!validateForm()) {
            return;
        }

        setIsSubmitting(true);

        const data = new FormData();
        data.append('name', form.name.trim());
        data.append('price', String(Number(form.price)));
        data.append('description', form.description.trim());

        if (form.image) {
            data.append('image', form.image);
        }

        if (isEditing) {
            data.append('_method', 'PUT');
            router.post(`/products/${form.id}`, data, {
                forceFormData: true,
                onSuccess: () => {
                    resetForm();
                    setShowModal(false);
                    setIsSubmitting(false);
                },
                onError: (error: any) => {
                    console.error('Error saving product:', error);
                    if (error.image) {
                        setErrors({ ...errors, image: error.image });
                    } else {
                        alert('Failed to save product. Please try again.');
                    }
                    setIsSubmitting(false);
                },
            });
        } else {
            router.post('/products', data, {
                forceFormData: true,
                onSuccess: () => {
                    resetForm();
                    setShowModal(false);
                    setIsSubmitting(false);
                },
                onError: (error: any) => {
                    console.error('Error saving product:', error);
                    if (error.image) {
                        setErrors({ ...errors, image: error.image });
                    } else {
                        alert('Failed to save product. Please try again.');
                    }
                    setIsSubmitting(false);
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
        setErrors({});
        setIsEditing(false);
        setImagePreview(null);
    };

    const deleteProduct = (id: number) => {
        if (!confirm('Are you sure you want to delete this product? This action cannot be undone.')) return;

        router.delete(`/products/${id}`, {
            preserveScroll: true,
            onSuccess: () => {
                // Optional: Show success message
            },
            onError: () => {
                alert('Failed to delete product. Please try again.');
            },
        });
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
        setImagePreview(`/storage/${item.image}`);
        setIsEditing(true);
        setShowModal(true);
        setErrors({});
    };

    const filteredItems = items.filter((item: any) =>
        item.name.toLowerCase().includes(search.toLowerCase())
    );

    // Format file size for display
    const formatFileSize = (bytes: number): string => {
        if (bytes === 0) return '0 Bytes';
        const k = 1024;
        const sizes = ['Bytes', 'KB', 'MB', 'GB'];
        const i = Math.floor(Math.log(bytes) / Math.log(k));
        return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
    };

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
                            className="w-full bg-gray-800 border border-gray-700 rounded-xl p-3 text-white outline-none focus:ring-2 focus:ring-green-500"
                        />

                        <button
                            onClick={openAddModal}
                            className="bg-white text-black px-4 py-2 rounded-xl font-semibold hover:bg-gray-200 transition"
                        >
                            ➕ Add Food Item
                        </button>

                    </div>

                    {/* ================= TABLE VIEW ================= */}
                    <div className="bg-gray-900 border border-gray-800 rounded-2xl overflow-hidden overflow-x-auto">

                        <table className="w-full text-left min-w-[600px]">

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

                                {filteredItems.length === 0 ? (
                                    <tr>
                                        <td colSpan={5} className="p-6 text-center text-gray-400">
                                            No products found
                                        </td>
                                    </tr>
                                ) : (
                                    filteredItems.map((item: any) => (
                                        <tr
                                            key={item.id}
                                            className="border-t border-gray-800 hover:bg-gray-800 transition"
                                        >
                                            <td className="p-3">
                                                <img
                                                    src={`/storage/${item.image}`}
                                                    className="w-12 h-12 rounded-lg object-cover"
                                                    alt={item.name}
                                                />
                                            </td>
                                            <td className="p-3 font-semibold">
                                                {item.name}
                                            </td>
                                            <td className="p-3 text-gray-400 text-sm max-w-xs truncate">
                                                {item.description}
                                            </td>
                                            <td className="p-3 text-green-400 font-bold">
                                                Rs. {Number(item.price).toLocaleString()}
                                            </td>
                                            <td className="p-3 text-right space-x-2">
                                                <button
                                                    onClick={() => editProduct(item)}
                                                    className="bg-blue-600 px-3 py-1 rounded-lg text-sm hover:bg-blue-700 transition"
                                                >
                                                    Edit
                                                </button>
                                                <button
                                                    onClick={() => deleteProduct(item.id)}
                                                    className="bg-red-600 px-3 py-1 rounded-lg text-sm hover:bg-red-700 transition"
                                                >
                                                    Delete
                                                </button>
                                            </td>
                                        </tr>
                                    ))
                                )}

                            </tbody>

                        </table>

                    </div>

                </div>
            </div>

            {/* ================= MODAL ================= */}
            {showModal && (
                <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50 p-4">
                    <div className="bg-gray-900 border border-gray-800 rounded-2xl p-6 w-full max-w-lg space-y-4 max-h-[90vh] overflow-y-auto">

                        <h2 className="text-xl font-bold">
                            {isEditing ? '✏️ Edit Food Item' : '➕ Add Food Item'}
                        </h2>

                        {/* Name Input */}
                        <div>
                            <input
                                name="name"
                                placeholder="Food Name"
                                value={form.name}
                                onChange={handleChange}
                                className={`w-full bg-gray-800 border ${
                                    errors.name ? 'border-red-500' : 'border-gray-700'
                                } p-3 rounded-xl text-white outline-none focus:ring-2 focus:ring-green-500`}
                            />
                            {errors.name && (
                                <p className="text-red-500 text-sm mt-1">{errors.name}</p>
                            )}
                        </div>

                        {/* Price Input */}
                        <div>
                            <input
                                name="price"
                                type="number"
                                step="0.01"
                                placeholder="Price (Rs.)"
                                value={form.price}
                                onChange={handleChange}
                                className={`w-full bg-gray-800 border ${
                                    errors.price ? 'border-red-500' : 'border-gray-700'
                                } p-3 rounded-xl text-white outline-none focus:ring-2 focus:ring-green-500`}
                            />
                            {errors.price && (
                                <p className="text-red-500 text-sm mt-1">{errors.price}</p>
                            )}
                        </div>

                        {/* Image Input */}
                        <div>
                            <input
                                type="file"
                                accept="image/jpeg,image/png,image/jpg,image/webp,image/gif"
                                onChange={handleFileChange}
                                className={`w-full bg-gray-800 border ${
                                    errors.image ? 'border-red-500' : 'border-gray-700'
                                } p-3 rounded-xl text-white file:mr-2 file:py-1 file:px-3 file:rounded-lg file:bg-gray-700 file:text-white file:border-0`}
                            />
                            {errors.image && (
                                <p className="text-red-500 text-sm mt-1">{errors.image}</p>
                            )}
                            {!errors.image && (
                                <p className="text-gray-500 text-xs mt-1">
                                    Max size: {formatFileSize(MAX_FILE_SIZE)}. Allowed: JPEG, PNG, WEBP, GIF
                                </p>
                            )}
                            {imagePreview && (
                                <div className="mt-2">
                                    <img 
                                        src={imagePreview} 
                                        alt="Preview" 
                                        className="w-32 h-32 object-cover rounded-lg border border-gray-700"
                                    />
                                </div>
                            )}
                        </div>

                        {/* Description Input */}
                        <div>
                            <textarea
                                name="description"
                                placeholder="Description"
                                value={form.description}
                                onChange={handleChange}
                                rows={4}
                                className={`w-full bg-gray-800 border ${
                                    errors.description ? 'border-red-500' : 'border-gray-700'
                                } p-3 rounded-xl text-white outline-none focus:ring-2 focus:ring-green-500`}
                            />
                            {errors.description && (
                                <p className="text-red-500 text-sm mt-1">{errors.description}</p>
                            )}
                            <p className="text-gray-500 text-xs mt-1">
                                {form.description.length}/1000 characters
                            </p>
                        </div>

                        {/* Action Buttons */}
                        <div className="flex gap-3 justify-end pt-4">
                            <button
                                onClick={() => {
                                    resetForm();
                                    setShowModal(false);
                                }}
                                className="bg-gray-700 px-4 py-2 rounded-xl hover:bg-gray-600 transition"
                                disabled={isSubmitting}
                            >
                                Cancel
                            </button>
                            <button
                                onClick={saveProduct}
                                disabled={isSubmitting}
                                className="bg-white text-black px-4 py-2 rounded-xl font-semibold hover:bg-gray-200 transition disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                                {isSubmitting ? 'Saving...' : (isEditing ? 'Update' : 'Save')}
                            </button>
                        </div>

                    </div>
                </div>
            )}
        </>
    );
}