<?php

use App\Http\Controllers\ArchiveWorkerController;
use App\Http\Controllers\TransferController;
use App\Http\Controllers\UploadController;
use Illuminate\Support\Facades\Route;

Route::get('/', [TransferController::class, 'create'])->name('home');
Route::get('/archives/worker.js', ArchiveWorkerController::class)->name('archive.worker');

Route::post('/upload', [TransferController::class, 'store'])->middleware('throttle:upload');
Route::post('/uploads', [UploadController::class, 'store'])->middleware('throttle:upload');
Route::post('/uploads/{upload}/complete', [TransferController::class, 'store'])->whereUuid('upload');
Route::delete('/uploads/{upload}', [UploadController::class, 'destroy'])->whereUuid('upload');

Route::get('/retrieve/{code}', [TransferController::class, 'show'])
    ->middleware('throttle:retrieve')->name('retrieve');
Route::get('/retrieve/{code}/download/{id}', [TransferController::class, 'download'])
    ->middleware('throttle:download')->name('download');
