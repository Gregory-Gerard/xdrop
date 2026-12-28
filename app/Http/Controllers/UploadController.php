<?php

namespace App\Http\Controllers;

use App\Http\Requests\StartUploadRequest;
use App\Models\Upload;
use App\Services\UploadStorage;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Response;
use Illuminate\Support\Facades\DB;

class UploadController extends Controller
{
    public function store(StartUploadRequest $request, UploadStorage $storage): JsonResponse
    {
        return response()->json($storage->start($request->validated('files'), $request->session()->getId()));
    }

    public function destroy(Request $request, string $upload, UploadStorage $storage): Response
    {
        DB::transaction(function () use ($request, $upload, $storage) {
            $pending = Upload::forSession($upload, $request->session()->getId());
            abort_unless($pending, 404);

            $storage->cancel($pending);
        });

        return response()->noContent();
    }
}
