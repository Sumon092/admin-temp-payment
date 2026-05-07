<?php

namespace App\Http\Requests\Admin;

use App\Models\User;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;
use Illuminate\Validation\Validator;

class AdminUserUpdateRequest extends FormRequest
{
    protected function prepareForValidation(): void
    {
        if ($this->has('handle') && $this->input('handle') === '') {
            $this->merge(['handle' => null]);
        }
    }

    public function authorize(): bool
    {
        return $this->user() !== null && $this->user()->isAdmin();
    }

    /** @return array<string, mixed> */
    public function rules(): array
    {
        /** @var User $subject */
        $subject = $this->route('user');

        return [
            'name' => ['sometimes', 'string', 'max:255'],
            'email' => ['sometimes', 'email', 'max:255', Rule::unique('users', 'email')->ignore($subject->id)],
            'handle' => ['sometimes', 'nullable', 'string', 'max:255', Rule::unique('users', 'username')->ignore($subject->id)],
            'role' => ['sometimes', Rule::in(['admin', 'user'])],
            'is_active' => ['sometimes', 'boolean'],
            'plan_credits' => ['sometimes', 'integer', 'min:0', 'max:2147483647'],
            'credits' => ['sometimes', 'integer', 'min:0', 'max:2147483647'],
            'credits_used' => ['sometimes', 'integer', 'min:0', 'max:2147483647'],
            'password' => ['sometimes', 'nullable', 'string', 'min:8', 'confirmed'],
        ];
    }

    public function withValidator(Validator $validator): void
    {
        $validator->after(function (Validator $validator): void {
            if ($validator->errors()->isNotEmpty()) {
                return;
            }

            /** @var User|null $subject */
            $subject = $this->route('user');
            $actor = $this->user();

            if ($subject === null || $actor === null) {
                return;
            }

            if ($actor->id === $subject->id) {
                if ($this->has('role') && $this->input('role') === 'user') {
                    $validator->errors()->add('role', 'You cannot remove your own admin access from this screen.');
                }
                if ($this->has('is_active') && ! $this->boolean('is_active')) {
                    $validator->errors()->add('is_active', 'You cannot deactivate your own account.');
                }
            }
        });
    }
}
