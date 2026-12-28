<?php

namespace App\Http\Requests;

use App\Models\Upload;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Validator;

class StartUploadRequest extends FormRequest
{
    public function rules(): array
    {
        return [
            'files' => ['required', 'array', 'list', 'max:'.ini_get('max_file_uploads')],
            'files.*' => ['array:name,size'],
            'files.*.name' => ['required', 'string', 'max:191', 'not_regex:~[/\\\\\\x00-\\x1f]~'],
            'files.*.size' => ['required', 'integer:strict', 'min:0'],
        ];
    }

    public function after(): array
    {
        return [function (Validator $validator) {
            if ($validator->errors()->isNotEmpty()) {
                return;
            }

            if (array_sum(array_column($this->input('files'), 'size')) > Upload::MAX_BYTES) {
                $limit = Upload::MAX_BYTES / 1_000_000_000;
                $validator->errors()->add('files', "Le transfert dépasse la limite de {$limit} Go.");
            }
        }];
    }

    public function messages(): array
    {
        return [
            'files.max' => 'Vous pouvez envoyer jusqu’à :max fichiers.',
            'files.*.name.max' => 'Le nom du fichier est trop long.',
            'files.*.name.not_regex' => 'Le nom du fichier est invalide.',
        ];
    }
}
