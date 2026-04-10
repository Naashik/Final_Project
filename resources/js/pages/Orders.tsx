import { useMemo, useState } from "react";
import { Head } from '@inertiajs/react'

type Props = {
    orders: any[];
};

export default function UserDashboard({ orders }: Props) {

    const [openOrderId, setOpenOrderId] = useState<number | null>(null);

    const [search, setSearch] = useState("");
    const [fromDate, setFromDate] = useState("");
    const [toDate, setToDate] = useState("");

    const toggleOrder = (id: number) => {
        setOpenOrderId(openOrderId === id ? null : id);
    };

    // =========================
    // 🔍 FILTER FIXED (INCLUDING FOOD ITEMS)
    // =========================
    const filteredOrders = useMemo(() => {
        return orders.filter((order) => {

            const searchText = search.toLowerCase();

            const matchOrder =
                order.order_number?.toLowerCase().includes(searchText) ||
                order.name?.toLowerCase().includes(searchText);

            const matchItems =
                order.items?.some((item: any) =>
                    item.name?.toLowerCase().includes(searchText)
                );

            const matchSearch = searchText
                ? (matchOrder || matchItems)
                : true;

            const orderDate = new Date(order.created_at);
            const from = fromDate ? new Date(fromDate) : null;
            const to = toDate ? new Date(toDate) : null;

            const matchFrom = from ? orderDate >= from : true;
            const matchTo = to ? orderDate <= to : true;

            return matchSearch && matchFrom && matchTo;
        });
    }, [orders, search, fromDate, toDate]);

    return (
        <div className="bg-black min-h-screen text-white p-6">
  <Head title="Orders" /> 
            <div className="max-w-6xl mx-auto">

                <h1 className="text-3xl font-bold mb-6 text-left">
                    My Orders
                </h1>

                {/* FILTER */}
                <div className="bg-gray-900 border border-gray-800 rounded-2xl p-4 mb-6 space-y-4">

                    <input
                        type="text"
                        placeholder="Search order, name or food item..."
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        className="w-full bg-gray-800 border border-gray-700 rounded-xl p-3 text-white outline-none"
                    />

                    <div className="grid md:grid-cols-2 gap-4">

                        <input
                            type="date"
                            value={fromDate}
                            onChange={(e) => setFromDate(e.target.value)}
                            className="bg-gray-800 border border-gray-700 rounded-xl p-3 text-white w-full"
                        />

                        <input
                            type="date"
                            value={toDate}
                            onChange={(e) => setToDate(e.target.value)}
                            className="bg-gray-800 border border-gray-700 rounded-xl p-3 text-white w-full"
                        />

                    </div>

                </div>

                {/* EMPTY */}
                {filteredOrders.length === 0 && (
                    <p className="text-gray-400">No orders found</p>
                )}

                {/* ORDERS */}
                <div className="space-y-6">

                    {filteredOrders.map((order) => (
                        <div
                            key={order.id}
                            onClick={() => toggleOrder(order.id)}
                            className="bg-gray-900 rounded-2xl p-5 border border-gray-800 cursor-pointer hover:bg-gray-800 transition"
                        >

                            <div className="flex justify-between">

                                {/* LEFT */}
                                <div className="space-y-1">

                                    <p className="text-sm text-gray-400">
                                        {new Date(order.created_at).toLocaleString()}
                                    </p>

                                    <h2 className="text-lg font-semibold">
                                        {order.order_number}
                                    </h2>

                                    <p className="text-sm text-gray-300">
                                        {order.name}
                                    </p>

                                    {/* ✅ STATUS ADDED HERE */}
                                    <p className="text-sm text-yellow-400 font-semibold">
                                        Status: {order.status}
                                    </p>

                                    <p className="text-sm text-gray-400 capitalize">
                                        Payment: {order.payment}
                                    </p>

                                    <p className="text-xl font-bold">
                                        Rs. {order.total}
                                    </p>

                                </div>

                                {/* RIGHT */}
                                <div className="text-right">
                                    <p className="text-xs text-gray-400">
                                        Meals Contributed
                                    </p>
                                    <p className="text-lg font-bold text-green-400">
                                        {order.meals_contributed}
                                    </p>
                                </div>

                            </div>

                            {/* ITEMS */}
                            {openOrderId === order.id && (
                                <div className="border-t border-gray-800 pt-3 mt-3 space-y-2">

                                    {order.items.map((item: any) => (
                                        <div
                                            key={item.id}
                                            className="text-sm text-gray-300"
                                        >
                                            🍔 {item.qty} × {item.name} — Rs. {item.price * item.qty}
                                        </div>
                                    ))}

                                </div>
                            )}

                        </div>
                    ))}

                </div>

            </div>
        </div>
    );
}