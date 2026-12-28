<?php

namespace App\Http\Controllers;

use Illuminate\Http\Response;
use Illuminate\Support\Facades\Vite;

class ArchiveWorkerController extends Controller
{
    public function __invoke(): Response
    {
        $moduleUrl = json_encode(Vite::asset('resources/js/archive-worker.ts'), JSON_THROW_ON_ERROR);

        return response("import {$moduleUrl};", 200, ['Content-Type' => 'text/javascript']);
    }
}
