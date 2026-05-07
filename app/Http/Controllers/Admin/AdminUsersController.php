<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\AdminUserCreditsAdjustRequest;
use App\Http\Requests\Admin\AdminUserUpdateRequest;
use App\Models\User;
use App\Support\AdminUserPayload;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Inertia\Inertia;
use Inertia\Response;

class AdminUsersController extends Controller
{
    public function index(Request $request): Response
    {
        $search = (string) $request->query('search', '');
        $role = (string) $request->query('role', 'all');
        $status = (string) $request->query('status', 'all');
        $perPage = (int) $request->query('per_page', 12);
        if (! in_array($perPage, [12, 25, 50, 100], true)) {
            $perPage = 12;
        }

        $query = User::query()->orderByDesc('id');

        if ($role !== 'all') {
            $query->where('role', $role);
        }
        if ($status === 'active') {
            $query->where('is_active', true);
        } elseif ($status === 'inactive') {
            $query->where('is_active', false);
        }

        if ($search !== '') {
            $term = '%'.mb_strtolower($search).'%';
            $query->where(function ($q) use ($term): void {
                $q->whereRaw('LOWER(name) LIKE ?', [$term])
                    ->orWhereRaw('LOWER(email) LIKE ?', [$term])
                    ->orWhereRaw('LOWER(username) LIKE ?', [$term]);
            });
        }

        $paginator = $query->paginate($perPage)->withQueryString();
        $ids = $paginator->getCollection()->pluck('id')->all();
        $sessions = AdminUserPayload::latestSessionsForUserIds($ids);

        $rows = $paginator->getCollection()->map(
            fn (User $u): array => AdminUserPayload::row($u, $sessions),
        )->values()->all();
        $paginator->setCollection(collect($rows));

        $stats = [
            'totalUsers' => User::query()->count(),
            'activeUsers' => User::query()->where('is_active', true)->count(),
            'newUsersThisWeek' => User::query()->where('created_at', '>=', now()->subDays(7))->count(),
        ];

        return Inertia::render('Admin/Users', [
            'stats' => $stats,
            'users' => $paginator,
            'signupTrend' => AdminUserPayload::signupTrendLast7Days(),
            'filters' => [
                'search' => $search,
                'role' => $role,
                'status' => $status,
                'per_page' => $perPage,
            ],
            'filterOptions' => [
                'roles' => [
                    ['value' => 'all', 'label' => 'All roles'],
                    ['value' => 'admin', 'label' => 'Admin'],
                    ['value' => 'user', 'label' => 'User'],
                ],
                'statuses' => [
                    ['value' => 'all', 'label' => 'All statuses'],
                    ['value' => 'active', 'label' => 'Active'],
                    ['value' => 'inactive', 'label' => 'Inactive'],
                ],
            ],
        ]);
    }

    public function show(User $user): Response
    {
        $sessions = AdminUserPayload::latestSessionsForUserIds([$user->id]);

        return Inertia::render('Admin/Users/Show', [
            'user' => AdminUserPayload::row($user, $sessions),
            'subscriptionCount' => 0,
            'creditPackages' => [],
            'recentPurchases' => [],
            'creditTransactions' => [],
        ]);
    }

    public function edit(User $user): Response
    {
        $sessions = AdminUserPayload::latestSessionsForUserIds([$user->id]);

        return Inertia::render('Admin/Users/Edit', [
            'user' => AdminUserPayload::row($user, $sessions),
            'subscriptionCount' => 0,
            'creditPackages' => [],
            'recentPurchases' => [],
            'creditTransactions' => [],
        ]);
    }

    public function update(AdminUserUpdateRequest $request, User $user): RedirectResponse
    {
        $data = $request->validated();

        if (array_key_exists('handle', $data)) {
            $handle = trim((string) $data['handle']);
            $data['username'] = $handle === '' ? null : $handle;
            unset($data['handle']);
        }

        if (array_key_exists('credits', $data)) {
            $data['remaining_credits'] = (int) $data['credits'];
            unset($data['credits']);
        }

        if (array_key_exists('password', $data)) {
            $pw = $data['password'];
            if ($pw === null || $pw === '') {
                unset($data['password']);
            }
        }

        $user->fill($data);
        $user->save();

        return redirect()
            ->route('admin.users.show', $user)
            ->with('success', 'User updated.');
    }

    public function adjustCredits(AdminUserCreditsAdjustRequest $request, User $user): RedirectResponse
    {
        $validated = $request->validated();
        $amount = (int) $validated['amount'];
        $action = (string) $validated['action'];

        $remaining = (int) $user->remaining_credits;
        if ($action === 'add') {
            $remaining += $amount;
        } else {
            $remaining = max(0, $remaining - $amount);
        }

        $user->remaining_credits = $remaining;
        $user->save();

        return redirect()
            ->route('admin.users.show', $user)
            ->with('success', $action === 'add' ? 'Credits added.' : 'Credits removed.');
    }

    public function impersonate(Request $request, User $user): RedirectResponse
    {
        if ($request->session()->has('impersonator_id')) {
            return redirect()
                ->route('admin.users.index')
                ->with('error', 'You are already viewing the app as another user. Switch back first.');
        }

        $admin = $request->user();
        if ($admin === null || ! $admin->isAdmin()) {
            abort(403);
        }

        if ($admin->id === $user->id) {
            return redirect()
                ->route('admin.users.index')
                ->with('error', 'You are already signed in as this account.');
        }

        if ($user->isAdmin()) {
            return redirect()
                ->route('admin.users.index')
                ->with('error', 'Signing in as admin accounts is not allowed.');
        }

        $request->session()->put('impersonator_id', $admin->id);
        $request->session()->put('impersonator_name', (string) $admin->name);

        Auth::login($user);
        $request->session()->regenerate();

        return redirect()
            ->to($user->homeUrl())
            ->with('success', 'You are now signed in as '.$user->name.'.');
    }

    public function destroy(Request $request, User $user): RedirectResponse
    {
        if ($request->user()?->id === $user->id) {
            return redirect()
                ->route('admin.users.index')
                ->with('error', 'You cannot delete your own account.');
        }

        $user->delete();

        return redirect()
            ->route('admin.users.index')
            ->with('success', 'User deleted.');
    }
}
