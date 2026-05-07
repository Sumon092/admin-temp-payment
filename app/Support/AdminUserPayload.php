<?php

namespace App\Support;

use App\Models\User;
use Carbon\Carbon;
use Carbon\CarbonInterface;
use Illuminate\Support\Collection;

final class AdminUserPayload
{
    /**
     * @param  Collection<int, object{user_id: int|null, last_activity: int, ip_address: string|null}>  $latestSessions
     * @return array<string, mixed>
     */
    public static function row(User $user, Collection $latestSessions): array
    {
        $session = $latestSessions->get($user->id);
        $lastLoginAt = null;
        $lastLoginIp = null;
        if ($session !== null) {
            $lastLoginAt = Carbon::createFromTimestamp((int) $session->last_activity)->toIso8601String();
            $lastLoginIp = $session->ip_address !== null ? (string) $session->ip_address : null;
        }

        $isActive = (bool) $user->is_active;
        $planCredits = (int) $user->plan_credits;
        $type = $planCredits >= 5000 ? 'Premium' : 'Free';

        return [
            'id' => (int) $user->id,
            'name' => (string) $user->name,
            'email' => (string) $user->email,
            'username' => $user->username !== null ? (string) $user->username : null,
            'role' => (string) $user->role,
            'is_admin' => $user->isAdmin(),
            'credits_used' => (int) $user->credits_used,
            'remaining_credits' => (int) $user->remaining_credits,
            'plan_credits' => $planCredits,
            'type' => $type,
            'last_login_at' => $lastLoginAt,
            'last_login_ip' => $lastLoginIp,
            'status' => $isActive ? 'active' : 'inactive',
            'is_active' => $isActive,
            'email_verified_at' => $user->email_verified_at?->toIso8601String(),
            'subscribed_at' => null,
            'created_at' => $user->created_at?->toIso8601String() ?? now()->toIso8601String(),
            'avatar' => $user->avatar !== null ? (string) $user->avatar : null,
        ];
    }

    /**
     * @return list<array{k: string, v: int}>
     */
    public static function signupTrendLast7Days(): array
    {
        $out = [];
        for ($i = 6; $i >= 0; $i--) {
            /** @var CarbonInterface $day */
            $day = now()->subDays($i)->startOfDay();
            $count = User::query()
                ->where('created_at', '>=', $day)
                ->where('created_at', '<=', $day->copy()->endOfDay())
                ->count();
            $out[] = ['k' => $day->format('D'), 'v' => $count];
        }

        return $out;
    }

    /**
     * Latest session row per user_id (highest last_activity).
     *
     * @param  list<int>|array<int, int>  $userIds
     * @return Collection<int, object{user_id: int|null, last_activity: int, ip_address: string|null}>
     */
    public static function latestSessionsForUserIds(array $userIds): Collection
    {
        if ($userIds === []) {
            return collect();
        }

        $ids = array_values(array_unique(array_map('intval', $userIds)));

        /** @var Collection<int, object{user_id: int|null, last_activity: int, ip_address: string|null}> $rows */
        $rows = \DB::table('sessions')
            ->select(['user_id', 'last_activity', 'ip_address'])
            ->whereIn('user_id', $ids)
            ->whereNotNull('user_id')
            ->orderByDesc('last_activity')
            ->get();

        return $rows->groupBy('user_id')->map->first();
    }
}
