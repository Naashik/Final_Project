import React, { useState } from "react";
import { router } from "@inertiajs/react";
import { Head } from '@inertiajs/react'

type Order = {
    id: number;
    order_number: string;
    name: string;
    phone: string;
    email: string;
    address: string;
    city: string;
    postal: string;
    notes: string;
    total: number;
    meals_contributed: number;
    status: string;
    created_at?: string;
    items?: {
        id: number;
        name: string;
        price: number;
        qty: number;
    }[];
};

const STATUS_OPTIONS = [
    "Processing",
    "Accepted",
    "Not Accepted",
    "Delivering",
    "Completed",
];

export default function ManageOrders({ orders = [] }: { orders: Order[] }) {

    const [updatingId, setUpdatingId] = useState<number | null>(null);
    const [openOrderId, setOpenOrderId] = useState<number | null>(null);

    const [search, setSearch] = useState("");
    const [fromDate, setFromDate] = useState("");
    const [toDate, setToDate] = useState("");

    // ================= TOGGLE ORDER DETAILS =================
    const toggleOrder = (id: number) => {
        setOpenOrderId(openOrderId === id ? null : id);
    };

    // ================= STATUS UPDATE =================
    const handleStatusChange = (orderId: number, status: string) => {
        setUpdatingId(orderId);

        router.put(`/admin/orders/update-status/${orderId}`, {
            status,
        }, {
            preserveScroll: true,
            preserveState: true,
            onSuccess: () => {
                setUpdatingId(null);
            },
            onError: () => {
                setUpdatingId(null);
                console.error("Failed to update order status");
            },
            onFinish: () => {
                setUpdatingId(null);
            },
        });
    };

    // ================= FILTER =================
    const filteredOrders = orders.filter((order: Order) => {

        const matchSearch =
            order.order_number?.toLowerCase().includes(search.toLowerCase()) ||
            order.name?.toLowerCase().includes(search.toLowerCase()) ||
            order.phone?.toLowerCase().includes(search.toLowerCase()) ||
            order.email?.toLowerCase().includes(search.toLowerCase());

        const orderDate = order.created_at
            ? new Date(order.created_at)
            : null;

        const from = fromDate ? new Date(fromDate) : null;
        const to = toDate ? new Date(toDate) : null;

        const matchDate =
            (!from || (orderDate && orderDate >= from)) &&
            (!to || (orderDate && orderDate <= to));

        return matchSearch && matchDate;
    });

    return (
        <div className="bg-black min-h-screen text-white p-6">
  <Head title="Manage Orders" /> 
            <div className="max-w-6xl mx-auto space-y-6">

                {/* ================= TOP BAR ================= */}
                <div className="bg-gray-900 border border-gray-800 rounded-2xl p-4 space-y-4">

                    <input
                        type="text"
                        placeholder="Search order number, customer, phone or email..."
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        className="w-full bg-gray-800 border border-gray-700 rounded-xl p-3 text-white outline-none focus:ring-2 focus:ring-green-500"
                    />

                    <div className="flex gap-3">
                        <input
                            type="date"
                            value={fromDate}
                            onChange={(e) => setFromDate(e.target.value)}
                            className="bg-gray-800 border border-gray-700 rounded-xl p-3 text-white w-full focus:ring-2 focus:ring-green-500"
                        />

                        <input
                            type="date"
                            value={toDate}
                            onChange={(e) => setToDate(e.target.value)}
                            className="bg-gray-800 border border-gray-700 rounded-xl p-3 text-white w-full focus:ring-2 focus:ring-green-500"
                        />
                    </div>

                </div>

                {/* ================= TABLE ================= */}
                <div className="bg-gray-900 border border-gray-800 rounded-2xl overflow-hidden">

                    <table className="w-full text-left">

                        <thead className="bg-gray-800 text-gray-300 text-sm">
                            <tr>
                                <th className="p-3">Order #</th>
                                <th className="p-3">Customer</th>
                                <th className="p-3">Amount</th>
                                <th className="p-3">Meals</th>
                                <th className="p-3">Status</th>
                            </tr>
                        </thead>

                        <tbody>

                            {filteredOrders.length === 0 ? (
                                <tr>
                                    <td colSpan={5} className="p-6 text-center text-gray-400">
                                        No orders found
                                    </td>
                                </tr>
                            ) : (
                                filteredOrders.map((order: Order) => (
                                    <React.Fragment key={order.id}>
                                        {/* ================= MAIN ROW ================= */}
                                        <tr
                                            onClick={() => toggleOrder(order.id)}
                                            className="border-t border-gray-800 hover:bg-gray-800 transition cursor-pointer"
                                        >
                                            <td className="p-3 font-semibold">
                                                {order.order_number}
                                            </td>

                                            <td className="p-3 text-gray-300">
                                                {order.name}
                                            </td>

                                            <td className="p-3 text-green-400 font-bold">
                                                Rs. {Number(order.total).toLocaleString()}
                                            </td>

                                            <td className="p-3 text-gray-300">
                                                {order.meals_contributed}
                                            </td>

                                            <td className="p-3" onClick={(e) => e.stopPropagation()}>
                                                <select
                                                    value={order.status}
                                                    onChange={(e) =>
                                                        handleStatusChange(order.id, e.target.value)
                                                    }
                                                    disabled={updatingId === order.id}
                                                    className="bg-gray-800 border border-gray-700 px-3 py-2 rounded-xl text-white focus:ring-2 focus:ring-green-500"
                                                >
                                                    {STATUS_OPTIONS.map((status) => (
                                                        <option key={status} value={status}>
                                                            {status}
                                                        </option>
                                                    ))}
                                                </select>

                                                {updatingId === order.id && (
                                                    <span className="ml-2 text-xs text-gray-400">
                                                        Updating...
                                                    </span>
                                                )}
                                            </td>
                                        </tr>

                                        {/* ================= DROPDOWN ROW WITH CUSTOMER DETAILS ================= */}
                                        {openOrderId === order.id && (
                                            <tr>
                                                <td colSpan={5} className="bg-gray-950 p-4">
                                                    <div className="space-y-4">
                                                        
                                                        {/* Customer Information Section */}
                                                        <div className="border border-gray-800 rounded-xl p-4">
                                                            <h3 className="text-white font-bold mb-3 border-b border-gray-800 pb-2">
                                                                Customer Information
                                                            </h3>
                                                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                                                <div>
                                                                    <p className="text-gray-400 text-sm">Full Name</p>
                                                                    <p className="text-white font-medium">{order.name}</p>
                                                                </div>
                                                                <div>
                                                                    <p className="text-gray-400 text-sm">Phone Number</p>
                                                                    <p className="text-white font-medium">{order.phone || 'N/A'}</p>
                                                                </div>
                                                                <div>
                                                                    <p className="text-gray-400 text-sm">Email Address</p>
                                                                    <p className="text-white font-medium">{order.email || 'N/A'}</p>
                                                                </div>
                                                                <div>
                                                                    <p className="text-gray-400 text-sm">Meals Contributed</p>
                                                                    <p className="text-green-400 font-bold">{order.meals_contributed} meals</p>
                                                                </div>
                                                            </div>
                                                        </div>

                                                        {/* Shipping/Delivery Address Section */}
                                                        <div className="border border-gray-800 rounded-xl p-4">
                                                            <h3 className="text-white font-bold mb-3 border-b border-gray-800 pb-2">
                                                                Delivery Address
                                                            </h3>
                                                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                                                <div className="md:col-span-2">
                                                                    <p className="text-gray-400 text-sm">Address</p>
                                                                    <p className="text-white font-medium">{order.address || 'N/A'}</p>
                                                                </div>
                                                                <div>
                                                                    <p className="text-gray-400 text-sm">City</p>
                                                                    <p className="text-white font-medium">{order.city || 'N/A'}</p>
                                                                </div>
                                                                <div>
                                                                    <p className="text-gray-400 text-sm">Postal Code</p>
                                                                    <p className="text-white font-medium">{order.postal || 'N/A'}</p>
                                                                </div>
                                                            </div>
                                                        </div>

                                                        {/* Order Notes Section */}
                                                        {order.notes && (
                                                            <div className="border border-gray-800 rounded-xl p-4">
                                                                <h3 className="text-white font-bold mb-3 border-b border-gray-800 pb-2">
                                                                    Order Notes
                                                                </h3>
                                                                <p className="text-gray-300">{order.notes}</p>
                                                            </div>
                                                        )}

                                                        {/* Ordered Items Section */}
                                                        <div className="border border-gray-800 rounded-xl p-4">
                                                            <h3 className="text-white font-bold mb-3 border-b border-gray-800 pb-2">
                                                                Ordered Items
                                                            </h3>
                                                            {order.items && order.items.length > 0 ? (
                                                                <div className="overflow-x-auto">
                                                                    <table className="w-full text-left">
                                                                        <thead className="text-gray-400 text-sm">
                                                                            <tr>
                                                                                <th className="pb-2">Item Name</th>
                                                                                <th className="pb-2 text-center">Quantity</th>
                                                                                <th className="pb-2 text-right">Price</th>
                                                                                <th className="pb-2 text-right">Subtotal</th>
                                                                            </tr>
                                                                        </thead>
                                                                        <tbody>
                                                                            {order.items.map((item) => (
                                                                                <tr key={item.id} className="border-t border-gray-800">
                                                                                    <td className="py-2 text-gray-300">{item.name}</td>
                                                                                    <td className="py-2 text-center text-gray-300">{item.qty}</td>
                                                                                    <td className="py-2 text-right text-gray-300">Rs. {item.price.toLocaleString()}</td>
                                                                                    <td className="py-2 text-right text-gray-300">Rs. {(item.qty * item.price).toLocaleString()}</td>
                                                                                </tr>
                                                                            ))}
                                                                        </tbody>
                                                                        <tfoot className="border-t border-gray-800">
                                                                            <tr>
                                                                                <td colSpan={3} className="py-2 text-right font-bold text-white">Total:</td>
                                                                                <td className="py-2 text-right font-bold text-green-400">Rs. {order.total.toLocaleString()}</td>
                                                                            </tr>
                                                                        </tfoot>
                                                                    </table>
                                                                </div>
                                                            ) : (
                                                                <p className="text-gray-500">No items found</p>
                                                            )}
                                                        </div>

                                                        {/* Order Summary Card */}
                                                        <div className="bg-gray-900 border border-gray-800 rounded-xl p-4">
                                                            <h3 className="text-white font-bold mb-3 border-b border-gray-800 pb-2">
                                                                Order Summary
                                                            </h3>
                                                            <div className="grid grid-cols-2 gap-4">
                                                                <div>
                                                                    <p className="text-gray-400 text-sm">Order Number</p>
                                                                    <p className="text-white font-mono text-sm">{order.order_number}</p>
                                                                </div>
                                                                <div>
                                                                    <p className="text-gray-400 text-sm">Order Date</p>
                                                                    <p className="text-white">{order.created_at ? new Date(order.created_at).toLocaleDateString() : 'N/A'}</p>
                                                                </div>
                                                                <div>
                                                                    <p className="text-gray-400 text-sm">Order Status</p>
                                                                    <p className={`font-semibold ${
                                                                        order.status === 'Completed' ? 'text-green-400' :
                                                                        order.status === 'Processing' ? 'text-yellow-400' :
                                                                        order.status === 'Delivering' ? 'text-blue-400' :
                                                                        order.status === 'Accepted' ? 'text-purple-400' :
                                                                        'text-red-400'
                                                                    }`}>{order.status}</p>
                                                                </div>
                                                                <div>
                                                                    <p className="text-gray-400 text-sm">Meals Donated</p>
                                                                    <p className="text-green-400 font-bold">{order.meals_contributed} meals</p>
                                                                </div>
                                                            </div>
                                                        </div>

                                                    </div>
                                                </td>
                                            </tr>
                                        )}
                                    </React.Fragment>
                                ))
                            )}

                        </tbody>

                    </table>

                </div>

            </div>
        </div>
    );
}