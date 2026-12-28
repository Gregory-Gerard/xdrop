<?php

namespace App\Http\Controllers;

use App\Http\Requests\StoreTransferRequest;
use App\Models\Transfer;
use App\Services\CreateTransfer;
use Illuminate\Http\RedirectResponse;
use Inertia\Inertia;
use Inertia\Response;

class TransferController extends Controller
{
    public function create(): Response
    {
        return Inertia::render('index', [
            'maxFiles' => (int) ini_get('max_file_uploads'),
        ]);
    }

    public function store(
        StoreTransferRequest $request,
        CreateTransfer $createTransfer,
        ?string $upload = null,
    ): RedirectResponse {
        $code = $createTransfer->handle($upload, $request->session()->getId(), $request->validated('message'));

        Inertia::flash('code', $code);

        return to_route('home');
    }

    public function show(string $code): Response
    {
        $transfers = Transfer::forCode($code)->get();

        abort_if($transfers->isEmpty(), 404);

        return Inertia::render('retrieve', [
            'archiveWorkerUrl' => route('archive.worker'),
            'message' => $transfers->firstWhere('type', 'message')?->content,
            'files' => $transfers->where('type', 'file')->values()->map(fn (Transfer $file) => [
                'name' => $file->original_name,
                'size' => $file->size,
                'url' => route('download', ['code' => $file->code, 'id' => $file->id]),
            ]),
        ]);
    }

    public function download(string $code, int $id): RedirectResponse
    {
        $file = Transfer::forCode($code)->findOrFail($id);

        return response()->redirectTo($file->temporaryDownloadUrl());
    }
}
