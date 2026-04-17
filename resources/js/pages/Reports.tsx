import React, { useState } from 'react';
import { Head } from '@inertiajs/react';

interface ReportData {
    summary: {
        total_orders: number;
        total_revenue: number;
        average_order_value: number;
        total_meals_contributed: number;
        completed_orders: number;
        processing_orders: number;
    };
    ordersByStatus: Array<{
        status: string;
        count: number;
        revenue: number;
    }>;
    topProducts: Array<{
        id: number;
        name: string;
        total_quantity: number;
        total_revenue: number;
    }>;
    customerInsights: {
        unique_customers: number;
        repeat_customers: number;
        top_customers: Array<{
            name: string;
            email: string;
            order_count: number;
            total_spent: number;
        }>;
    };
    trends: {
        labels: string[];
        orders: number[];
        revenue: number[];
        meals: number[];
    };
    chartData: {
        daily: {
            labels: string[];
            orders: number[];
            revenue: number[];
        };
    };
    filters: {
        start_date: string;
        end_date: string;
        period: string;
    };
}

export default function Reports({ summary, ordersByStatus, topProducts, customerInsights, filters }: ReportData) {
    const [startDate, setStartDate] = useState(filters.start_date);
    const [endDate, setEndDate] = useState(filters.end_date);
    const [period, setPeriod] = useState(filters.period);
    const [exporting, setExporting] = useState(false);

    const applyFilters = () => {
        window.location.href = `/reports?start_date=${startDate}&end_date=${endDate}&period=${period}`;
    };

    const exportReport = () => {
        setExporting(true);
        window.location.href = `/reports/export?start_date=${startDate}&end_date=${endDate}`;
        setTimeout(() => setExporting(false), 1000);
    };

    return (
        <div className="bg-black min-h-screen text-white p-6">
            <Head title="Reports & Analytics" />
            
            <div className="max-w-7xl mx-auto space-y-6">
                {/* Header */}
                <div className="flex justify-between items-center">
            
                    <button
                        onClick={exportReport}
                        disabled={exporting}
                        className="bg-green-600 hover:bg-green-700 px-6 py-2 rounded-xl font-semibold transition disabled:opacity-50"
                    >
                        {exporting ? 'Exporting...' : '📥 Export Report'}
                    </button>
                </div>

                {/* Filters */}
                <div className="bg-gray-900 border border-gray-800 rounded-2xl p-4">
                    <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                        <div>
                            <label className="block text-sm text-gray-400 mb-2">Start Date</label>
                            <input
                                type="date"
                                value={startDate}
                                onChange={(e) => setStartDate(e.target.value)}
                                className="w-full bg-gray-800 border border-gray-700 rounded-xl p-3 text-white"
                            />
                        </div>
                        <div>
                            <label className="block text-sm text-gray-400 mb-2">End Date</label>
                            <input
                                type="date"
                                value={endDate}
                                onChange={(e) => setEndDate(e.target.value)}
                                className="w-full bg-gray-800 border border-gray-700 rounded-xl p-3 text-white"
                            />
                        </div>
                        <div>
                            <label className="block text-sm text-gray-400 mb-2">Period</label>
                            <select
                                value={period}
                                onChange={(e) => setPeriod(e.target.value)}
                                className="w-full bg-gray-800 border border-gray-700 rounded-xl p-3 text-white"
                            >
                                <option value="daily">Daily</option>
                                <option value="weekly">Weekly</option>
                                <option value="monthly">Monthly</option>
                                <option value="yearly">Yearly</option>
                            </select>
                        </div>
                        <div className="flex items-end">
                            <button
                                onClick={applyFilters}
                                className="w-full bg-blue-600 hover:bg-blue-700 px-6 py-3 rounded-xl font-semibold transition"
                            >
                                Apply Filters
                            </button>
                        </div>
                    </div>
                </div>

                {/* Summary Cards */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    <div className="bg-gray-900 border border-gray-800 rounded-2xl p-6">
                        <div className="text-gray-400 text-sm mb-2">Total Revenue</div>
                        <div className="text-3xl font-bold text-green-400">
                            Rs. {summary.total_revenue.toLocaleString()}
                        </div>
                        <div className="text-sm text-gray-500 mt-2">
                            From {summary.total_orders} orders
                        </div>
                    </div>

                    <div className="bg-gray-900 border border-gray-800 rounded-2xl p-6">
                        <div className="text-gray-400 text-sm mb-2">Average Order Value</div>
                        <div className="text-3xl font-bold text-blue-400">
                            Rs. {Math.round(summary.average_order_value).toLocaleString()}
                        </div>
                        <div className="text-sm text-gray-500 mt-2">
                            Per transaction
                        </div>
                    </div>

                    <div className="bg-gray-900 border border-gray-800 rounded-2xl p-6">
                        <div className="text-gray-400 text-sm mb-2">Meals Contributed</div>
                        <div className="text-3xl font-bold text-orange-400">
                            {summary.total_meals_contributed.toLocaleString()}
                        </div>
                        <div className="text-sm text-gray-500 mt-2">
                            Social impact
                        </div>
                    </div>

                    <div className="bg-gray-900 border border-gray-800 rounded-2xl p-6">
                        <div className="text-gray-400 text-sm mb-2">Completed Orders</div>
                        <div className="text-3xl font-bold text-green-400">
                            {summary.completed_orders}
                        </div>
                        <div className="text-sm text-gray-500 mt-2">
                            Out of {summary.total_orders} total
                        </div>
                    </div>

                    <div className="bg-gray-900 border border-gray-800 rounded-2xl p-6">
                        <div className="text-gray-400 text-sm mb-2">Unique Customers</div>
                        <div className="text-3xl font-bold text-purple-400">
                            {customerInsights.unique_customers}
                        </div>
                        <div className="text-sm text-gray-500 mt-2">
                            {customerInsights.repeat_customers} repeat customers
                        </div>
                    </div>

                    <div className="bg-gray-900 border border-gray-800 rounded-2xl p-6">
                        <div className="text-gray-400 text-sm mb-2">Completion Rate</div>
                        <div className="text-3xl font-bold text-yellow-400">
                            {summary.total_orders > 0 
                                ? Math.round((summary.completed_orders / summary.total_orders) * 100)
                                : 0}%
                        </div>
                        <div className="text-sm text-gray-500 mt-2">
                            Orders fulfilled
                        </div>
                    </div>
                </div>

                {/* Top Products */}
                <div className="bg-gray-900 border border-gray-800 rounded-2xl p-6">
                    <h2 className="text-xl font-bold mb-4">Top Selling Products</h2>
                    <div className="space-y-3">
                        {topProducts.map((product, index) => (
                            <div key={product.id} className="flex justify-between items-center p-3 bg-gray-800 rounded-lg">
                                <div className="flex items-center gap-3">
                                    <span className="text-2xl font-bold text-gray-500">#{index + 1}</span>
                                    <div>
                                        <div className="font-semibold">{product.name}</div>
                                        <div className="text-sm text-gray-400">
                                            {product.total_quantity} units sold
                                        </div>
                                    </div>
                                </div>
                                <div className="text-right">
                                    <div className="font-bold text-green-400">
                                        Rs. {product.total_revenue.toLocaleString()}
                                    </div>
                                </div>
                            </div>
                        ))}
                        {topProducts.length === 0 && (
                            <div className="text-center text-gray-400 py-4">No products found</div>
                        )}
                    </div>
                </div>

                {/* Orders by Status */}
                <div className="bg-gray-900 border border-gray-800 rounded-2xl p-6">
                    <h2 className="text-xl font-bold mb-4">Orders by Status</h2>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                        {ordersByStatus.map((status) => (
                            <div key={status.status} className="bg-gray-800 rounded-xl p-4">
                                <div className="text-gray-400 text-sm">{status.status}</div>
                                <div className="text-2xl font-bold mt-2">{status.count} orders</div>
                                <div className="text-green-400 font-semibold mt-1">
                                    Rs. {status.revenue.toLocaleString()}
                                </div>
                                <div className="text-sm text-gray-500 mt-2">
                                    {summary.total_orders > 0 
                                        ? Math.round((status.count / summary.total_orders) * 100)
                                        : 0}% of total
                                </div>
                            </div>
                        ))}
                    </div>
                </div>

                {/* Top Customers */}
                <div className="bg-gray-900 border border-gray-800 rounded-2xl p-6">
                    <h2 className="text-xl font-bold mb-4">Top Customers</h2>
                    <div className="overflow-x-auto">
                        <table className="w-full">
                            <thead className="bg-gray-800 text-gray-300">
                                <tr>
                                    <th className="p-3 text-left">Customer</th>
                                    <th className="p-3 text-left">Email</th>
                                    <th className="p-3 text-center">Orders</th>
                                    <th className="p-3 text-right">Total Spent</th>
                                </tr>
                            </thead>
                            <tbody>
                                {customerInsights.top_customers.map((customer, index) => (
                                    <tr key={index} className="border-t border-gray-800">
                                        <td className="p-3 font-semibold">{customer.name}</td>
                                        <td className="p-3 text-gray-300">{customer.email}</td>
                                        <td className="p-3 text-center">{customer.order_count}</td>
                                        <td className="p-3 text-right font-bold text-green-400">
                                            Rs. {customer.total_spent.toLocaleString()}
                                        </td>
                                    </tr>
                                ))}
                                {customerInsights.top_customers.length === 0 && (
                                    <tr className="border-t border-gray-800">
                                        <td colSpan={4} className="p-3 text-center text-gray-400">
                                            No customers found
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>
        </div>
    );
}