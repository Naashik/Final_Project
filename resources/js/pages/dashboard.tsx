import { Head } from '@inertiajs/react';
import { useMemo } from 'react';
import {
    LineChart,
    Line,
    XAxis,
    YAxis,
    Tooltip,
    ResponsiveContainer,
} from 'recharts';

type Props = {
    orders?: any[];
    products?: any[];
};

export default function Dashboard({ orders = [], products = [] }: Props) {

    const stats = useMemo(() => {

        const totalOrders = orders.length;
        const totalProducts = products.length;

        const totalSpent = orders.reduce(
            (sum, o) => sum + Number(o.total || 0),
            0
        );

        const mealsContributed = Math.floor(totalSpent / 1000);

        // 📊 GROUP DATA BY DATE
        const groupedOrders: Record<string, number> = {};
        const groupedMeals: Record<string, number> = {};

        orders.forEach(order => {
            const date = new Date(order.created_at).toISOString().split('T')[0];

            groupedOrders[date] = (groupedOrders[date] || 0) + 1;
            groupedMeals[date] =
                (groupedMeals[date] || 0) + Math.floor(Number(order.total || 0) / 1000);
        });

        const orderChart = Object.keys(groupedOrders).map(date => ({
            date,
            orders: groupedOrders[date],
        }));

        const mealsChart = Object.keys(groupedMeals).map(date => ({
            date,
            meals: groupedMeals[date],
        }));

        return {
            totalOrders,
            totalProducts,
            mealsContributed,
            orderChart,
            mealsChart,
        };

    }, [orders, products]);

    return (
        <>
            <Head title="Dashboard" />

            <div className="bg-black min-h-screen text-white">

                <div className="flex flex-col gap-6 p-6">

                    {/* 🔥 TOP STATS */}
                    <div className="grid md:grid-cols-3 gap-6">

                        <div className="bg-gray-900 p-6 rounded-xl border border-gray-800">
                            <p className="text-gray-400 text-sm">Total Products</p>
                            <h2 className="text-3xl font-bold mt-2">
                                {stats.totalProducts}
                            </h2>
                        </div>

                        <div className="bg-gray-900 p-6 rounded-xl border border-gray-800">
                            <p className="text-gray-400 text-sm">Total Orders</p>
                            <h2 className="text-3xl font-bold mt-2">
                                {stats.totalOrders}
                            </h2>
                        </div>

                        <div className="bg-gray-900 p-6 rounded-xl border border-gray-800">
                            <p className="text-gray-400 text-sm">Meals Contributed</p>
                            <h2 className="text-3xl font-bold mt-2 text-green-400">
                                {stats.mealsContributed}
                            </h2>
                        </div>

                    </div>

                    {/* 🔥 CHARTS */}
                    <div className="grid md:grid-cols-2 gap-6">

                        {/* 📈 ORDERS TREND */}
                        <div className="bg-gray-900 p-6 rounded-xl border border-gray-800">
                            <h2 className="mb-4 font-semibold">Orders Over Time</h2>

                            <ResponsiveContainer width="100%" height={300}>
                                <LineChart data={stats.orderChart}>
                                    <XAxis dataKey="date" stroke="#aaa" />
                                    <YAxis stroke="#aaa" />
                                    <Tooltip />
                                    <Line
                                        type="monotone"
                                        dataKey="orders"
                                        stroke="#3b82f6"
                                        strokeWidth={3}
                                    />
                                </LineChart>
                            </ResponsiveContainer>
                        </div>

                        {/* 🍽 MEALS IMPACT */}
                        <div className="bg-gray-900 p-6 rounded-xl border border-gray-800">
                            <h2 className="mb-4 font-semibold">
                                Meals Contribution Trend
                            </h2>

                            <ResponsiveContainer width="100%" height={300}>
                                <LineChart data={stats.mealsChart}>
                                    <XAxis dataKey="date" stroke="#aaa" />
                                    <YAxis stroke="#aaa" />
                                    <Tooltip />
                                    <Line
                                        type="monotone"
                                        dataKey="meals"
                                        stroke="#22c55e"
                                        strokeWidth={3}
                                    />
                                </LineChart>
                            </ResponsiveContainer>
                        </div>

                    </div>

                </div>
            </div>
        </>
    );
}