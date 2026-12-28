<?php

namespace App\Services;

use App\Models\Transfer;
use App\Models\Upload;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

class CreateTransfer
{
    public function __construct(private UploadStorage $storage) {}

    public function handle(?string $uploadId, string $sessionId, ?string $message): string
    {
        return DB::transaction(function () use ($uploadId, $sessionId, $message) {
            $upload = $uploadId ? Upload::forSession($uploadId, $sessionId) : null;
            $transferExpired = $upload?->code && Transfer::forCode($upload->code)->doesntExist();

            if (($uploadId && ! $upload) || $transferExpired) {
                throw ValidationException::withMessages(['files' => 'L’envoi a expiré. Renvoyez les fichiers.']);
            }

            if ($upload?->code) {
                return $upload->code;
            }

            $files = $upload ? $this->storage->finish($upload) : [];
            $code = Transfer::generateCode();

            foreach ($files as $file) {
                $transfer = new Transfer;
                $transfer->type = 'file';
                $transfer->original_name = $file['name'];
                $transfer->content = $file['path'];
                $transfer->code = $code;
                $transfer->size = $file['size'];
                $transfer->save();
            }

            if (filled($message)) {
                $transfer = new Transfer;
                $transfer->type = 'message';
                $transfer->content = $message;
                $transfer->code = $code;
                $transfer->save();
            }

            if ($upload) {
                $upload->files = [];
                $upload->code = $code;
                $upload->save();
            }

            return $code;
        });
    }
}
