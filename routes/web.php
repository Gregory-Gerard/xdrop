<?php

use App\Models\Transfer;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;
use Illuminate\Support\Facades\Storage;
use Inertia\Inertia;

Route::get('/', fn () => Inertia::render('index', [
    'maxFiles' => (int) ini_get('max_file_uploads'),
]))->name('home');

Route::post('/upload', function (Request $request) {
    $fileCount = $request->integer('file_count');
    $request->validate([
        'files' => $fileCount > 0
            ? ['required', 'array', "size:{$fileCount}"]
            : ['array'],
        'files.*' => 'required_without:message|nullable|file',
        'message' => 'required_without:files|nullable|string',
    ], [
        'required_without' => 'Ajoutez un fichier ou saisissez un message.',
        'files.required' => 'Aucun fichier reçu. Réessayez.',
        'files.size' => 'Certains fichiers sont manquants. Vérifiez votre sélection et réessayez.',
        'files.*.uploaded' => 'Échec de l’envoi du fichier. Réessayez.',
    ]);

    $otherTransfers = Transfer::all();

    do {
        $code = mt_rand(1000, 9999);
    } while ($otherTransfers->contains('code', $code));

    if ($request->has('files') && $request->file('files')) {
        foreach ($request->file('files') as $file) {
            $path = Storage::putFile('files', $file);

            $transfer = new Transfer;
            $transfer->type = 'file';
            $transfer->original_name = $file->getClientOriginalName();
            $transfer->content = $path;
            $transfer->code = $code;
            $transfer->size = $file->getSize();
            $transfer->saveOrFail();
        }
    }

    if ($request->filled('message')) {
        $transfer = new Transfer;
        $transfer->type = 'message';
        $transfer->content = $request->input('message');
        $transfer->code = $code;
        $transfer->saveOrFail();
    }

    Inertia::flash('code', $code);

    return to_route('home');
})->middleware('throttle:upload');

Route::get('/retrieve/{code}', function (string $code) {
    $transfer = Transfer::where('code', $code)->orderBy('type', 'desc');

    if (! $transfer->exists()) {
        abort(404);
    }

    $transfer = $transfer->get();

    return Inertia::render('retrieve', [
        'message' => $transfer->firstWhere('type', 'message')?->content,
        'files' => $transfer->where('type', 'file')->values()->map(fn (Transfer $file) => [
            'name' => $file->original_name,
            'size' => $file->size,
            'url' => url("retrieve/{$code}/download/{$file->id}"),
        ]),
    ]);
})->middleware('throttle:retrieve');

Route::get('/retrieve/{code}/download/{id}', function (string $code, int $id) {
    $file = Transfer::where('code', $code)->where('id', $id)->firstOrFail();

    return response()->redirectTo(
        Storage::temporaryUrl(
            $file->content,
            now()->addMinutes(5),
            [
                'ResponseContentType' => 'application/octet-stream',
                'ResponseContentDisposition' => "attachment; filename={$file->original_name}",
            ]
        )
    );
})->middleware('throttle:download');
