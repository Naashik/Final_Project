<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class AdminMiddleware
{
    public function handle($request, Closure $next)
{
    if (auth()->user()->email !== 'naashiknazar@gmail.com') {
        return redirect('/user-dashboard'); // ✅ redirect instead of 403
    }

    return $next($request);
}
}