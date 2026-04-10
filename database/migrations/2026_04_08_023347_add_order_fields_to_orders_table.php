<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('orders', function (Blueprint $table) {

            if (!Schema::hasColumn('orders', 'order_number')) {
                $table->string('order_number');
            }

            if (!Schema::hasColumn('orders', 'meals_contributed')) {
                $table->integer('meals_contributed')->default(0);
            }

        });
    }

    public function down(): void
    {
        Schema::table('orders', function (Blueprint $table) {

            if (Schema::hasColumn('orders', 'order_number')) {
                $table->dropColumn('order_number');
            }

            if (Schema::hasColumn('orders', 'meals_contributed')) {
                $table->dropColumn('meals_contributed');
            }

        });
    }
};