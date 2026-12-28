<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Model;

class Upload extends Model
{
    use HasUuids;

    public const MAX_BYTES = 10_000_000_000;

    public const MULTIPART_THRESHOLD = 50_000_000;

    public const PART_SIZE = 16_000_000;

    public const INCOMPLETE_MESSAGE = 'Le transfert est incomplet. Réessayez.';

    public $timestamps = false;

    protected function casts(): array
    {
        return [
            'files' => 'array',
            'expires_at' => 'datetime',
        ];
    }

    public static function ownerForSession(string $sessionId): string
    {
        return hash('sha256', $sessionId);
    }

    public static function forSession(string $id, string $sessionId): ?self
    {
        return self::where('owner', self::ownerForSession($sessionId))
            ->where('expires_at', '>', now())
            ->lockForUpdate()
            ->find($id);
    }

    public function filePath(int $index): string
    {
        return "files/{$this->id}-{$index}.bin";
    }

    public function pendingDirectory(): string
    {
        return "pending/{$this->id}";
    }

    public function partPath(int $index, int $part): string
    {
        return $this->pendingDirectory()."/{$index}-{$part}";
    }

    public static function partSize(int $size, int $number): int
    {
        if (self::partCount($size) === 1) {
            return $size;
        }

        return min(self::PART_SIZE, $size - ($number - 1) * self::PART_SIZE);
    }

    public static function partCount(int $size): int
    {
        return $size <= self::MULTIPART_THRESHOLD ? 1 : (int) ceil($size / self::PART_SIZE);
    }
}
