<?php

namespace App\Services;

use Aws\Signature\S3SignatureV4;
use DateTimeInterface;
use GuzzleHttp\Psr7\Request;
use GuzzleHttp\Psr7\Uri;
use Illuminate\Filesystem\AwsS3V3Adapter;

class UploadSignature extends S3SignatureV4
{
    public static function url(
        AwsS3V3Adapter $disk,
        string $path,
        int $bytes,
        DateTimeInterface $expires,
        array $query = [],
    ): string {
        $client = $disk->getClient();
        $uri = new Uri($client->getObjectUrl($disk->getConfig()['bucket'], $disk->path($path)));
        $request = new Request('PUT', Uri::withQueryValues($uri, $query), ['Content-Length' => (string) $bytes]);
        $signer = new self('s3', $client->getRegion());

        return (string) $signer->presign($request, $client->getCredentials()->wait(), $expires)->getUri();
    }

    protected function getHeaderBlacklist(): array
    {
        // The SDK excludes Content-Length by default. Each PUT must match its reserved size.
        $headers = parent::getHeaderBlacklist();
        unset($headers['content-length']);

        return $headers;
    }
}
