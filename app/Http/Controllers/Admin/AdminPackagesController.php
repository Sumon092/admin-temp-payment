<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class AdminPackagesController extends Controller
{
    public function index(Request $request): Response
    {
        $products = AdminDemoRepository::paginate(
            AdminDemoRepository::products(),
            $request,
            'admin.packages.index',
            10,
            [10, 12, 25, 50]
        );

        return Inertia::render('Admin/Packages/Index', [
            'products' => $products,
        ]);
    }

    public function create(): Response
    {
        return Inertia::render('Admin/Packages/Create', [
            'form' => AdminDemoRepository::emptyPackageForm(),
        ]);
    }

    public function edit(int $package): Response
    {
        $product = AdminDemoRepository::findProduct($package);
        if ($product === null) {
            abort(404);
        }

        return Inertia::render('Admin/Packages/Edit', [
            'productId' => $package,
            'form' => AdminDemoRepository::packageFormFromProduct($product),
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        return redirect()
            ->route('admin.packages.index')
            ->with('success', 'Demo mode: package was not saved.');
    }

    public function update(Request $request, int $package): RedirectResponse
    {
        if (AdminDemoRepository::findProduct($package) === null) {
            abort(404);
        }

        return redirect()
            ->route('admin.packages.index')
            ->with('success', 'Demo mode: package was not saved.');
    }
}
