<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Order extends Model
{
    protected $fillable = [
    'order_number',
    'name',
    'phone',
    'email',
    'address',
    'city',
    'meals_contributed',
    'postal',
    'notes',
    'payment',
    'total',
    'status',
];

public function items()
{
    return $this->hasMany(OrderItem::class);
}


}
