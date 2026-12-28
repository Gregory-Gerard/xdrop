<?php

use App\Http\Controllers\ArchiveWorkerController;
use App\Http\Controllers\TransferController;
use Illuminate\Support\Facades\Route;

Route::get('/', [TransferController::class, 'create'])->name('home');
Route::get('/archives/worker.js', ArchiveWorkerController::class)->name('archive.worker');

Route::post('/upload', [TransferController::class, 'store'])->middleware('throttle:upload');
Route::get('/retrieve/{code}', [TransferController::class, 'show'])
    ->middleware('throttle:retrieve')->name('retrieve');
Route::get('/retrieve/{code}/download/{id}', [TransferController::class, 'download'])
    ->middleware('throttle:download')->name('download');
