<?php

namespace App\Http\Controllers;

use App\Models\Order;
use App\Models\OrderItem;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;

class ReportController extends Controller
{
    public function index(Request $request)
    {
        // Get date range filters
        $startDate = $request->get('start_date', now()->startOfMonth()->toDateString());
        $endDate = $request->get('end_date', now()->toDateString());
        $period = $request->get('period', 'monthly');
        
        // Base query with date filter
        $ordersQuery = Order::with('items')
            ->whereBetween('created_at', [$startDate . ' 00:00:00', $endDate . ' 23:59:59']);
        
        // Summary Statistics
        $summary = [
            'total_orders' => (clone $ordersQuery)->count(),
            'total_revenue' => (clone $ordersQuery)->sum('total'),
            'average_order_value' => (clone $ordersQuery)->avg('total') ?? 0,
            'total_meals_contributed' => (clone $ordersQuery)->sum('meals_contributed'),
            'completed_orders' => (clone $ordersQuery)->where('status', 'Completed')->count(),
            'processing_orders' => (clone $ordersQuery)->where('status', 'Processing')->count(),
        ];
        
        // Orders by status
        $ordersByStatus = Order::whereBetween('created_at', [$startDate . ' 00:00:00', $endDate . ' 23:59:59'])
            ->select('status', DB::raw('count(*) as count'), DB::raw('sum(total) as revenue'))
            ->groupBy('status')
            ->get();
        
        // Top selling products
        $topProducts = OrderItem::join('orders', 'order_items.order_id', '=', 'orders.id')
            ->whereBetween('orders.created_at', [$startDate . ' 00:00:00', $endDate . ' 23:59:59'])
            ->select(
                'order_items.id',
                'order_items.name', 
                DB::raw('SUM(order_items.qty) as total_quantity'), 
                DB::raw('SUM(order_items.qty * order_items.price) as total_revenue')
            )
            ->groupBy('order_items.id', 'order_items.name')
            ->orderBy('total_revenue', 'DESC')
            ->limit(10)
            ->get();
        
        // Customer insights
        $customerInsights = [
            'unique_customers' => (clone $ordersQuery)->distinct('email')->count('email'),
            'repeat_customers' => (clone $ordersQuery)->select('email')
                ->groupBy('email')
                ->havingRaw('COUNT(*) > 1')
                ->count(),
            'top_customers' => (clone $ordersQuery)
                ->select('name', 'email', DB::raw('COUNT(*) as order_count'), DB::raw('SUM(total) as total_spent'))
                ->groupBy('name', 'email')
                ->orderBy('total_spent', 'DESC')
                ->limit(5)
                ->get(),
        ];
        
        // Get trends data
        $trends = $this->getTrendsData($startDate, $endDate, $period);
        
        // Get chart data
        $chartData = $this->getChartData($startDate, $endDate);
        
        return Inertia::render('Reports', [  // Changed from 'Admin/Reports' to 'Reports'
            'summary' => $summary,
            'ordersByStatus' => $ordersByStatus,
            'topProducts' => $topProducts,
            'customerInsights' => $customerInsights,
            'trends' => $trends,
            'chartData' => $chartData,
            'filters' => [
                'start_date' => $startDate,
                'end_date' => $endDate,
                'period' => $period,
            ]
        ]);
    }
    
    private function getTrendsData($startDate, $endDate, $period)
    {
        $groupBy = match($period) {
            'daily' => 'DATE(created_at)',
            'weekly' => 'YEARWEEK(created_at)',
            'monthly' => 'DATE_FORMAT(created_at, "%Y-%m")',
            'yearly' => 'YEAR(created_at)',
            default => 'DATE(created_at)',
        };
        
        $trends = Order::whereBetween('created_at', [$startDate . ' 00:00:00', $endDate . ' 23:59:59'])
            ->select(
                DB::raw("{$groupBy} as period"),
                DB::raw('COUNT(*) as orders_count'),
                DB::raw('SUM(total) as revenue'),
                DB::raw('SUM(meals_contributed) as meals_contributed')
            )
            ->groupBy('period')
            ->orderBy('period')
            ->get();
        
        return [
            'labels' => $trends->pluck('period'),
            'orders' => $trends->pluck('orders_count'),
            'revenue' => $trends->pluck('revenue'),
            'meals' => $trends->pluck('meals_contributed'),
        ];
    }
    
    private function getChartData($startDate, $endDate)
    {
        // Get last 7 days for line chart
        $last7Days = collect();
        for ($i = 6; $i >= 0; $i--) {
            $date = now()->subDays($i)->toDateString();
            $last7Days->put($date, ['orders' => 0, 'revenue' => 0]);
        }
        
        $dailyData = Order::whereBetween('created_at', [now()->subDays(6)->startOfDay(), now()->endOfDay()])
            ->select(
                DB::raw('DATE(created_at) as date'),
                DB::raw('COUNT(*) as orders'),
                DB::raw('SUM(total) as revenue')
            )
            ->groupBy('date')
            ->get()
            ->keyBy('date');
        
        foreach ($last7Days as $date => $value) {
            if ($dailyData->has($date)) {
                $last7Days[$date] = $dailyData[$date];
            }
        }
        
        return [
            'daily' => [
                'labels' => $last7Days->keys(),
                'orders' => $last7Days->pluck('orders'),
                'revenue' => $last7Days->pluck('revenue'),
            ]
        ];
    }
    
    public function export(Request $request)
    {
        $startDate = $request->get('start_date', now()->startOfMonth()->toDateString());
        $endDate = $request->get('end_date', now()->toDateString());
        
        $orders = Order::with('items')
            ->whereBetween('created_at', [$startDate . ' 00:00:00', $endDate . ' 23:59:59'])
            ->get();
        
        $fileName = "report_{$startDate}_to_{$endDate}.csv";
        $headers = [
            "Content-type" => "text/csv",
            "Content-Disposition" => "attachment; filename={$fileName}",
            "Pragma" => "no-cache",
            "Cache-Control" => "must-revalidate, post-check=0, pre-check=0",
            "Expires" => "0"
        ];
        
        $callback = function() use ($orders) {
            $file = fopen('php://output', 'w');
            
            // Add headers
            fputcsv($file, ['Order #', 'Customer Name', 'Email', 'Phone', 'Date', 'Status', 'Total (Rs.)', 'Meals Contributed']);
            
            // Add data rows
            foreach ($orders as $order) {
                fputcsv($file, [
                    $order->order_number,
                    $order->name,
                    $order->email,
                    $order->phone,
                    $order->created_at->format('Y-m-d H:i:s'),
                    $order->status,
                    $order->total,
                    $order->meals_contributed
                ]);
            }
            
            // Add summary
            fputcsv($file, []);
            fputcsv($file, ['SUMMARY']);
            fputcsv($file, ['Total Orders', $orders->count()]);
            fputcsv($file, ['Total Revenue', 'Rs. ' . number_format($orders->sum('total'), 2)]);
            fputcsv($file, ['Total Meals', $orders->sum('meals_contributed')]);
            
            fclose($file);
        };
        
        return response()->stream($callback, 200, $headers);
    }
}