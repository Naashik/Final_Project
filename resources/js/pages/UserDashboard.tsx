import { Head } from '@inertiajs/react';
import { useMemo } from 'react';
import {
    LineChart,
    Line,
    XAxis,
    YAxis,
    Tooltip,
    ResponsiveContainer,
    PieChart,
    Pie,
    Cell,
} from 'recharts';

type Props = {
    orders?: any[];
};

export default function UserDashboard({ orders = [] }: Props) {

    const { lineData, pieData, totalSpent, totalOrders, totalMeals } = useMemo(() => {

        const totalSpent = orders.reduce((sum, o) => sum + Number(o.total || 0), 0);
        const totalMeals = orders.reduce((sum, o) => sum + Number(o.meals_contributed || 0), 0);

        // ✅ LINE CHART → MEALS PER DAY
        const groupedMeals: Record<string, number> = {};

        orders.forEach(order => {
            const date = new Date(order.created_at).toISOString().split('T')[0];
            groupedMeals[date] = (groupedMeals[date] || 0) + Number(order.meals_contributed || 0);
        });

        const lineData = Object.keys(groupedMeals).map(date => ({
            date,
            meals: groupedMeals[date],
        }));

        // ✅ PIE CHART → PAYMENT METHOD SPLIT
        const paymentCount: Record<string, number> = {};

        orders.forEach(order => {
            const p = order.payment || 'unknown';
            paymentCount[p] = (paymentCount[p] || 0) + 1;
        });

        const pieData = Object.keys(paymentCount).map(key => ({
            name: key,
            value: paymentCount[key],
        }));

        return {
            lineData,
            pieData,
            totalSpent,
            totalOrders: orders.length,
            totalMeals,
        };

    }, [orders]);

    const COLORS = ['#22c55e', '#3b82f6', '#f59e0b'];

    const formatCurrency = (value: number) =>
        new Intl.NumberFormat('en-LK', {
            style: 'currency',
            currency: 'LKR',
        }).format(value);

    return (
        <>
            <Head title="Dashboard" />

            <div className="bg-black min-h-screen text-white p-6">

                <h1 className="text-3xl font-bold mb-8">Dashboard</h1>

                {/* 🔥 IMPACT MESSAGE */}
                <div className="mt-6 mb-8 bg-green-900/20 border border-green-700 p-5 rounded-xl">
                    <h2 className="font-semibold text-lg mb-2">
                        Your Social Impact 🌍
                    </h2>
                    <p className="text-sm text-gray-300">
                        You’ve contributed <strong>{totalMeals}</strong> meals to society.
                        Every order makes a difference ❤️
                    </p>
                </div>
                {/* ✅ TOP TILES */}
                <div className="grid gap-6 md:grid-cols-3 mb-8">

                    <div className="bg-gray-900 rounded-2xl p-6 border border-gray-800">
                        <p className="text-gray-400 text-sm">Total Orders</p>
                        <h2 className="text-3xl font-bold">{totalOrders}</h2>
                    </div>

                    <div className="bg-gray-900 rounded-2xl p-6 border border-gray-800">
                        <p className="text-gray-400 text-sm">Total Spent</p>
                        <h2 className="text-3xl font-bold">
                            {formatCurrency(totalSpent)}
                        </h2>
                    </div>

                    <div className="bg-gray-900 rounded-2xl p-6 border border-gray-800">
                        <p className="text-gray-400 text-sm">Meals Contributed</p>
                        <h2 className="text-3xl font-bold text-green-400">
                            {totalMeals}
                        </h2>
                    </div>

                </div>

                {/* ✅ CHARTS */}
                <div className="grid md:grid-cols-2 gap-6">

                    {/* 🔥 MEALS IMPACT GRAPH */}
                    <div className="bg-gray-900 rounded-2xl p-6 border border-gray-800">
                        <h2 className="text-lg font-semibold mb-4">
                            Meals Contribution Over Time 🍽
                        </h2>

                        <ResponsiveContainer width="100%" height={300}>
                            <LineChart data={lineData}>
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

                    {/* 🔥 PAYMENT METHOD GRAPH */}
                    <div className="bg-gray-900 rounded-2xl p-6 border border-gray-800">
                        <h2 className="text-lg font-semibold mb-4">
                            Payment Methods
                        </h2>

                        <ResponsiveContainer width="100%" height={300}>
                            <PieChart>
                                <Pie
                                    data={pieData}
                                    dataKey="value"
                                    nameKey="name"
                                    outerRadius={110}
                                    label
                                >
                                    {pieData.map((_, index) => (
                                        <Cell
                                            key={index}
                                            fill={COLORS[index % COLORS.length]}
                                        />
                                    ))}
                                </Pie>
                                <Tooltip />
                            </PieChart>
                        </ResponsiveContainer>
                    </div>

                </div>


            </div>
        </>
    );
}