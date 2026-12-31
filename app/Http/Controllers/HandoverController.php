<?php

namespace App\Http\Controllers;

use App\Support\Handover;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class HandoverController extends Controller
{
    public function __construct(private Handover $handover) {}

    public function edit(): Response
    {
        return Inertia::render('AdminPages/HandoverSettings', [
            'handoverDate' => $this->handover->date(),
        ]);
    }

    public function update(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'handover_date' => ['present', 'nullable', 'date_format:Y-m-d'],
        ]);

        $this->handover->setDate($validated['handover_date']);
        Inertia::clearHistory();

        return redirect()->route('handover.edit');
    }

    public function select(Request $request): RedirectResponse
    {
        $this->handover->select($request);
        Inertia::clearHistory();

        return back();
    }
}
