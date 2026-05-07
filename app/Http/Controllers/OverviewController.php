<?php

namespace App\Http\Controllers;

use Inertia\Inertia;
use Inertia\Response;

/**
 * Authenticated user home (non-admin). UI mirrors the admin dashboard but is a separate
 * Inertia page so product-specific changes do not affect `Dashboard/Index`.
 */
class OverviewController extends Controller
{
    public function index(): Response
    {
        return Inertia::render('Overview/Index', [
            'transactions' => [
                [
                    'id' => 't1',
                    'name' => 'Electricity Bill',
                    'type' => 'Payments',
                    'date' => '01-11-2025',
                    'time' => '04:23 PM',
                    'amount' => '$295.41',
                    'note' => 'Payment for monthly electricity bill',
                    'status' => 'failed',
                ],
                [
                    'id' => 't2',
                    'name' => 'Weekly Groceries',
                    'type' => 'Shopping',
                    'date' => '28-10-2025',
                    'time' => '03:56 PM',
                    'amount' => '$120.75',
                    'note' => 'Groceries shopping at local supermarket',
                    'status' => 'completed',
                ],
                [
                    'id' => 't3',
                    'name' => 'Movie Night',
                    'type' => 'Entertainment',
                    'date' => '16-10-2025',
                    'time' => '02:35 PM',
                    'amount' => '$75.99',
                    'note' => 'Tickets for movie night and snacks',
                    'status' => 'pending',
                ],
                [
                    'id' => 't4',
                    'name' => 'Gas Bill',
                    'type' => 'Payments',
                    'date' => '01-11-2025',
                    'time' => '04:40 PM',
                    'amount' => '$150.00',
                    'note' => 'Payment for monthly gas service',
                    'status' => 'pending',
                ],
                [
                    'id' => 't5',
                    'name' => 'Netflix Subscription',
                    'type' => 'Entertainment',
                    'date' => '05-10-2025',
                    'time' => '12:00 PM',
                    'amount' => '$15.99',
                    'note' => 'Monthly streaming subscription',
                    'status' => 'completed',
                ],
                [
                    'id' => 't6',
                    'name' => 'Internet Bill',
                    'type' => 'Payments',
                    'date' => '03-11-2025',
                    'time' => '09:15 AM',
                    'amount' => '$89.99',
                    'note' => 'Monthly broadband service payment',
                    'status' => 'completed',
                ],
            ],
        ]);
    }
}
