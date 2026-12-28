<?php

namespace App\Services;

use App\Models\Upload;
use Aws\S3\Exception\S3Exception;
use Aws\S3\S3Client;
use Illuminate\Filesystem\AwsS3V3Adapter;
use Illuminate\Validation\ValidationException;

class S3MultipartUpload
{
    private S3Client $client;

    private array $object;

    public function __construct(AwsS3V3Adapter $disk, string $path)
    {
        $this->client = $disk->getClient();
        $this->object = ['Bucket' => $disk->getConfig()['bucket'], 'Key' => $disk->path($path)];
    }

    public function start(): string
    {
        return $this->client->createMultipartUpload($this->object)['UploadId'];
    }

    public function complete(string $uploadId, int $size): void
    {
        $upload = $this->object + ['UploadId' => $uploadId];
        $parts = $this->client->listParts($upload)['Parts'] ?? [];
        $verified = [];

        foreach ($parts as $index => $part) {
            $partNumber = $index + 1;
            if ($part['PartNumber'] !== $partNumber || (int) $part['Size'] !== Upload::partSize($size, $partNumber)) {
                break;
            }

            $verified[] = ['PartNumber' => $part['PartNumber'], 'ETag' => $part['ETag']];
        }

        if (count($verified) !== Upload::partCount($size) || count($verified) !== count($parts)) {
            throw ValidationException::withMessages(['files' => Upload::INCOMPLETE_MESSAGE]);
        }

        $this->client->completeMultipartUpload($upload + ['MultipartUpload' => ['Parts' => $verified]]);
    }

    public function abort(string $uploadId): void
    {
        try {
            $this->client->abortMultipartUpload($this->object + ['UploadId' => $uploadId]);
        } catch (S3Exception $error) {
            if ($error->getAwsErrorCode() !== 'NoSuchUpload') {
                throw $error;
            }
        }
    }
}
