<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class StoreTransferRequest extends FormRequest
{
    public function rules(): array
    {
        $fileCount = $this->integer('file_count');

        return [
            'files' => $fileCount > 0
                ? ['required', 'array', "size:{$fileCount}"]
                : ['array'],
            'files.*' => 'required_without:message|nullable|file',
            'message' => 'required_without:files|nullable|string',
        ];
    }

    public function messages(): array
    {
        return [
            'required_without' => 'Ajoutez un fichier ou saisissez un message.',
            'files.required' => 'Aucun fichier reçu. Réessayez.',
            'files.size' => 'Certains fichiers sont manquants. Vérifiez votre sélection et réessayez.',
            'files.*.uploaded' => 'Échec de l’envoi du fichier. Réessayez.',
        ];
    }
}
