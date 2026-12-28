<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class StoreTransferRequest extends FormRequest
{
    public function rules(): array
    {
        return [
            'files' => 'missing',
            'message' => [$this->route('upload') ? 'nullable' : 'required', 'string'],
        ];
    }

    public function messages(): array
    {
        return [
            'files.missing' => 'Actualisez la page avant de renvoyer les fichiers.',
            'message.required' => 'Ajoutez un fichier ou saisissez un message.',
        ];
    }
}
