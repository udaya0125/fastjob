<?php

namespace App\Http\Middleware;

use App\Support\Handover;
use Closure;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Symfony\Component\HttpFoundation\Response;

class ShareHandover
{
    public function __construct(private Handover $handover) {}

    public function handle(Request $request, Closure $next): Response
    {
        if ($request->user()) {
            Inertia::encryptHistory();
            Inertia::share('handover', fn () => $this->handover->view($request));
        }

        return $next($request);
    }
}
