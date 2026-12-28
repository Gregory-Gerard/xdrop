<?php

use App\Models\Transfer;
use App\Services\UploadStorage;
use Carbon\Carbon;
use Illuminate\Foundation\Inspiring;
use Illuminate\Support\Facades\Artisan;
use Illuminate\Support\Facades\Schedule;
use Illuminate\Support\Facades\Storage;

Artisan::command('inspire', function () {
    $this->comment(Inspiring::quote());
})->purpose('Display an inspiring quote');

Schedule::call(function () {
    $dateToFlush = Carbon::now()->subMinutes(config('app.flush_transfers_after_n_minutes'));

    Transfer::where('type', 'message')->where('created_at', '<', $dateToFlush)->delete();

    $oldFiles = Transfer::where('type', 'file')->where('created_at', '<', $dateToFlush);
    Storage::delete($oldFiles->get()->pluck('content')->all());
    $oldFiles->delete();
})->everyMinute();

Schedule::call(fn (UploadStorage $storage) => $storage->prune())->everyFiveMinutes();
