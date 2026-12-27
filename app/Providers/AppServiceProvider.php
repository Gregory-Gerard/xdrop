<?php

namespace App\Providers;

use Illuminate\Cache\RateLimiting\Limit;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\RateLimiter;
use Illuminate\Support\Facades\Schema;
use Illuminate\Support\ServiceProvider;
use Inertia\ExceptionResponse;
use Inertia\Inertia;
use Symfony\Component\HttpFoundation\Response;

class AppServiceProvider extends ServiceProvider
{
    /**
     * Register any application services.
     */
    public function register(): void
    {
        //
    }

    /**
     * Bootstrap any application services.
     */
    public function boot(): void
    {
        Schema::defaultStringLength(191);

        Inertia::handleExceptionsUsing(function (ExceptionResponse $error) {
            if ($error->statusCode() === 404 && ! $error->response instanceof JsonResponse) {
                return $error->withSharedData()->render('not-found', [
                    'resource' => $error->request->routeIs('retrieve', 'download') ? 'transfer' : 'page',
                ]);
            }
        });

        RateLimiter::for('api', function (Request $request) {
            return Limit::perMinute(60)->by($request->user()?->id ?: $request->ip());
        });

        RateLimiter::for('upload', fn (Request $request) => Limit::perMinute(5)->by($request->ip()));

        RateLimiter::for('retrieve', function (Request $request) {
            return Limit::perMinute(5)
                ->by($request->ip())
                ->after(fn (Response $response) => $response->getStatusCode() === 404);
        });

        RateLimiter::for('download', fn (Request $request) => Limit::perMinute(60)->by($request->ip()));
    }
}
