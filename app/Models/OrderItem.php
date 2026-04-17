<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class OrderItem extends Model
{
    protected $fillable = ['order_id', 'name', 'price', 'qty'];
    
    // Add this relationship - links back to the order
    public function order()
    {
        return $this->belongsTo(Order::class);
    }
}