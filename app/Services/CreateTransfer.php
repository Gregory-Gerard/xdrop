<?php

namespace App\Services;

use App\Models\Transfer;
use Illuminate\Http\UploadedFile;

class CreateTransfer
{
    /**
     * @param  UploadedFile[]  $files
     */
    public function handle(array $files, ?string $message): string
    {
        $code = Transfer::generateCode();

        foreach ($files as $file) {
            $transfer = new Transfer;
            $transfer->type = 'file';
            $transfer->original_name = $file->getClientOriginalName();
            $transfer->content = $file->store('files');
            $transfer->code = $code;
            $transfer->size = $file->getSize();
            $transfer->saveOrFail();
        }

        if (filled($message)) {
            $transfer = new Transfer;
            $transfer->type = 'message';
            $transfer->content = $message;
            $transfer->code = $code;
            $transfer->saveOrFail();
        }

        return $code;
    }
}
