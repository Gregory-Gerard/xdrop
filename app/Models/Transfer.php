<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Scope;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;
use Illuminate\Support\Facades\Storage;
use Random\Randomizer;

class Transfer extends Model
{
    use HasFactory, SoftDeletes;

    /**
     * The attributes that should be cast.
     *
     * @var array
     */
    protected $casts = [
        'content' => 'encrypted',
    ];

    public static function generateCode(): string
    {
        $random = new Randomizer;

        do {
            $code = self::formatCode($random->getBytesFromString('23456789ABCDEFGHJKLMNPQRSTUVWXYZ', 6));
        } while (self::where('code', $code)->exists());

        return $code;
    }

    public static function formatCode(string $code): string
    {
        $code = strtoupper($code);

        return strlen($code) === 6 ? substr_replace($code, '-', 3, 0) : $code;
    }

    #[Scope]
    protected function forCode(Builder $query, string $code): void
    {
        $query->where('code', self::formatCode($code));
    }

    public function temporaryDownloadUrl(): string
    {
        return Storage::temporaryUrl($this->content, now()->addMinutes(5), [
            'ResponseContentType' => 'application/octet-stream',
            'ResponseContentDisposition' => "attachment; filename={$this->original_name}",
        ]);
    }
}
