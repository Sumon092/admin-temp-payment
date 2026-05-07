<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class PreferencesUpdateRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    /**
     * @return array<string, mixed>
     */
    public function rules(): array
    {
        $regionValues = array_column(config('registration.regions'), 'value');
        $localeValues = array_column(config('preferences.locales'), 'value');

        return [
            'timezone' => ['required', 'string', 'timezone:all'],
            'region' => ['nullable', 'string', Rule::in($regionValues)],
            'preferences' => ['required', 'array'],
            'preferences.locale' => ['required', 'string', Rule::in($localeValues)],
            'preferences.week_starts_on' => ['required', 'string', Rule::in(['monday', 'sunday'])],
            'preferences.date_format' => ['required', 'string', Rule::in(['mdy', 'dmy', 'ymd'])],
            'notifications_enabled' => ['required', 'boolean'],
        ];
    }

    protected function prepareForValidation(): void
    {
        $region = $this->input('region');
        if ($region === '') {
            $this->merge(['region' => null]);
        }
    }
}
