<?php

namespace App\Services;

use App\Models\Upload;
use Illuminate\Filesystem\AwsS3V3Adapter;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;
use Illuminate\Validation\ValidationException;

class UploadStorage
{
    public function start(array $files, string $sessionId): array
    {
        $upload = new Upload;
        $upload->owner = Upload::ownerForSession($sessionId);
        $upload->expires_at = now()->addHours(2);
        $upload->files = $files;
        $upload->save();

        $disk = Storage::disk();
        $urls = [];

        foreach ($files as $index => $file) {
            $count = Upload::partCount($file['size']);
            $uploadId = null;

            if ($count > 1 && $disk instanceof AwsS3V3Adapter) {
                $uploadId = (new S3MultipartUpload($disk, $upload->filePath($index)))->start();
                $files[$index]['uploadId'] = $uploadId;
                $upload->files = $files;
                $upload->save();
            }

            for ($part = 1; $part <= $count; $part++) {
                $path = $upload->partPath($index, $part);
                $urls[$index][] = $disk instanceof AwsS3V3Adapter
                    ? UploadSignature::url(
                        $disk,
                        $uploadId ? $upload->filePath($index) : $path,
                        Upload::partSize($file['size'], $part),
                        $upload->expires_at,
                        $uploadId ? ['uploadId' => $uploadId, 'partNumber' => (string) $part] : [],
                    )
                    : $disk->temporaryUploadUrl($path, $upload->expires_at)['url'];
            }
        }

        return ['id' => $upload->id, 'partSize' => Upload::PART_SIZE, 'urls' => $urls];
    }

    public function finish(Upload $upload): array
    {
        $files = [];

        foreach ($upload->files as $index => $file) {
            $path = $upload->filePath($index);

            if (! Storage::fileExists($path)) {
                if (isset($file['uploadId'])) {
                    $multipart = new S3MultipartUpload(Storage::disk(), $path);
                    $multipart->complete($file['uploadId'], $file['size']);
                } elseif (Upload::partCount($file['size']) > 1) {
                    $this->mergeLocalParts($upload, $index, $file['size']);
                } else {
                    $source = $upload->partPath($index, 1);
                    $this->checkSize($source, $file['size']);
                    Storage::move($source, $path);
                }
            }

            $this->checkSize($path, $file['size']);
            $files[] = ['path' => $path, 'name' => $file['name'], 'size' => $file['size']];
        }

        return $files;
    }

    public function cancel(Upload $upload): void
    {
        if ($upload->code) {
            return;
        }

        // A signed PUT may still land after cancellation. Sweep the prefix again after expiry.
        $this->deletePendingFiles($upload);
        $upload->owner = null;
        $upload->files = [];
        $upload->save();
    }

    public function prune(): void
    {
        Upload::where('expires_at', '<=', now()->subMinutes(5))->eachById(function (Upload $upload) {
            DB::transaction(function () use ($upload) {
                $upload = Upload::lockForUpdate()->find($upload->id);
                if (! $upload) {
                    return;
                }

                $this->deletePendingFiles($upload);
                $upload->delete();
            });
        });
    }

    private function deletePendingFiles(Upload $upload): void
    {
        foreach ($upload->files as $index => $file) {
            $path = $upload->filePath($index);

            if (isset($file['uploadId'])) {
                (new S3MultipartUpload(Storage::disk(), $path))->abort($file['uploadId']);
            }

            Storage::delete($path);
        }

        Storage::deleteDirectory($upload->pendingDirectory());
    }

    private function mergeLocalParts(Upload $upload, int $index, int $size): void
    {
        $parts = range(1, Upload::partCount($size));
        foreach ($parts as $number) {
            $this->checkSize($upload->partPath($index, $number), Upload::partSize($size, $number));
        }

        $pending = $upload->pendingDirectory()."/{$index}.bin";
        $output = fopen(Storage::path($pending), 'wb');
        try {
            foreach ($parts as $number) {
                $input = Storage::readStream($upload->partPath($index, $number));
                stream_copy_to_stream($input, $output);
                fclose($input);
            }
        } finally {
            fclose($output);
        }

        Storage::move($pending, $upload->filePath($index));
        foreach ($parts as $number) {
            Storage::delete($upload->partPath($index, $number));
        }
    }

    private function checkSize(string $path, int $size): void
    {
        if (! Storage::fileExists($path) || Storage::size($path) !== $size) {
            throw ValidationException::withMessages(['files' => Upload::INCOMPLETE_MESSAGE]);
        }
    }
}
