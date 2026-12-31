<?php

namespace App\Http\Controllers;

use App\Models\QuickCustomer;
use Illuminate\Http\Request;

class QuickCustomerController extends Controller
{
    private function rules(): array
    {
        return [
            'name' => 'required|string|max:255',
            'phone_number' => 'required|string|max:255',
            'interested_in' => 'required|string|max:1000',
            'remarks' => 'nullable|string',
        ];
    }

    public function index()
    {
        return response()->json(QuickCustomer::latest()->get());
    }

    public function store(Request $request)
    {
        $quickCustomer = QuickCustomer::create($request->validate($this->rules()));

        return response()->json([
            'message' => 'Quick lead created successfully',
            'data' => $quickCustomer,
        ], 201);
    }

    public function update(Request $request, $id)
    {
        $quickCustomer = QuickCustomer::findOrFail($id);
        $quickCustomer->update($request->validate($this->rules()));

        return response()->json([
            'message' => 'Quick lead updated successfully',
            'data' => $quickCustomer,
        ]);
    }

    public function destroy($id)
    {
        QuickCustomer::findOrFail($id)->delete();

        return response()->json(['message' => 'Quick lead deleted successfully']);
    }
}
