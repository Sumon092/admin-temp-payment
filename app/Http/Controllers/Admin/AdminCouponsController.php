<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class AdminCouponsController extends Controller
{
    public function index(Request $request): Response
    {
        $coupons = AdminDemoRepository::paginate(
            AdminDemoRepository::coupons(),
            $request,
            'admin.coupons.index',
            10,
            [10, 12, 25, 50]
        );

        return Inertia::render('Admin/Coupons/Index', [
            'coupons' => $coupons,
        ]);
    }

    public function create(): Response
    {
        return Inertia::render('Admin/Coupons/Create', [
            'currencies' => AdminDemoRepository::currencies(),
            'initialForm' => AdminDemoRepository::emptyCouponForm(),
        ]);
    }

    public function edit(int $coupon): Response
    {
        $row = AdminDemoRepository::findCoupon($coupon);
        if ($row === null) {
            abort(404);
        }

        return Inertia::render('Admin/Coupons/Edit', [
            'couponId' => $coupon,
            'currencies' => AdminDemoRepository::currencies(),
            'initialForm' => AdminDemoRepository::couponFormFromRow($row),
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        return redirect()
            ->route('admin.coupons.index')
            ->with('success', 'Demo mode: coupon was not created.');
    }

    public function update(Request $request, int $coupon): RedirectResponse
    {
        if (AdminDemoRepository::findCoupon($coupon) === null) {
            abort(404);
        }

        return redirect()
            ->route('admin.coupons.index')
            ->with('success', 'Demo mode: coupon was not saved.');
    }
}
