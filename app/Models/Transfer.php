<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;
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
}
