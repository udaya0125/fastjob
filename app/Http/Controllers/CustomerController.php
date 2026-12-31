<?php

namespace App\Http\Controllers;

use App\Models\Customer;
use App\Models\UserLog;
use App\Support\Handover;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;

class CustomerController extends Controller
{
    /**
     * Validation rules shared by store and update
     */
    private function rules(): array
    {
        return [
            'name' => 'required|string|max:255',
            'reference_by' => 'nullable|string|max:255',
            'permanent_address' => 'nullable|string',
            'temporary_address' => 'nullable|string',
            'contact_number' => 'required|string|max:20',
            'experience' => 'nullable|string',
            'interested_in' => 'nullable|string',

            'date_of_birth' => 'required|date|before:today',
            'father_name' => 'required|string|max:255',
            'nationality' => 'required|string|max:255',
            'gender' => 'required|string|in:Male,Female,Other',
            'religion' => 'required|string|max:255',
            'marital_status' => 'required|string|in:Single,Married,Divorced,Widowed',
            'citizenship_number' => 'required|string|max:255',
            'license_number' => 'nullable|string|max:255',

            // education rows
            'educations' => 'nullable|array|max:20',
            'educations.*.level' => 'required|string|max:255',
            'educations.*.name_of_board' => 'required|string|max:255',
            'educations.*.passed_year' => 'required|digits:4',
            'educations.*.gpa' => 'required|string|max:20',
            'educations.*.remarks' => 'nullable|string|max:255',
        ];
    }

    /**
     * Save education rows for a customer (replaces existing ones)
     */
    private function syncEducations(Customer $customer, ?array $educations): void
    {
        $customer->educations()->delete();

        foreach ($educations ?? [] as $education) {
            $customer->educations()->create([
                'level' => $education['level'],
                'name_of_board' => $education['name_of_board'],
                'passed_year' => $education['passed_year'],
                'gpa' => $education['gpa'],
                'remarks' => $education['remarks'] ?? null,
            ]);
        }
    }

    /**
     * Display a listing of customers
     */
    public function index(Request $request, Handover $handover)
    {
        $customers = $handover->filter(Customer::with('educations'), $request, 'created_at')
            ->latest()
            ->get();

        return response()->json($customers);
    }

    /**
     * Display a listing of customer names only
     */
    public function indexname()
    {
        $customers = Customer::select('id', 'name')
            ->latest()
            ->get();

        return response()->json($customers);
    }

    /**
     * Store a newly created customer
     */
    public function store(Request $request)
    {
        $validated = $request->validate($this->rules());

        $educations = $validated['educations'] ?? [];
        unset($validated['educations']);

        $customer = DB::transaction(function () use ($validated, $educations) {
            $customer = Customer::create($validated);
            $this->syncEducations($customer, $educations);

            return $customer;
        });

        $adminName = Auth::user()->name ?? 'System';

        // Log the creation action
        UserLog::create([
            'name' => $adminName,
            'ip_address' => $request->ip(),
            'title' => $adminName . ' created the customer ' . $customer->name,
        ]);

        return response()->json([
            'message' => 'Customer created successfully',
            'data' => $customer->load('educations'),
        ], 201);
    }

    /**
     * Update the specified customer
     */
    public function update(Request $request, $id)
    {
        $customer = Customer::findOrFail($id);
        $oldName = $customer->name;
        $adminName = Auth::user()->name ?? 'System';

        $validated = $request->validate($this->rules());

        $educations = $validated['educations'] ?? [];
        unset($validated['educations']);

        DB::transaction(function () use ($customer, $validated, $educations) {
            $customer->update($validated);
            $this->syncEducations($customer, $educations);
        });

        // Log the update action
        UserLog::create([
            'name' => $adminName,
            'ip_address' => $request->ip(),
            'title' => $adminName . ' updated the customer ' . $oldName,
        ]);

        return response()->json([
            'message' => 'Customer updated successfully',
            'data' => $customer->load('educations'),
        ]);
    }

    /**
     * Remove the specified customer
     */
    public function destroy($id)
    {
        $customer = Customer::findOrFail($id);
        $customerName = $customer->name;
        $adminName = Auth::user()->name ?? 'System';

        DB::transaction(function () use ($customer) {
            $customer->educations()->delete();
            $customer->delete();
        });

        // Log the deletion action
        UserLog::create([
            'name' => $adminName,
            'ip_address' => request()->ip(),
            'title' => $adminName . ' deleted the customer ' . $customerName,
        ]);

        return response()->json([
            'message' => 'Customer deleted successfully',
        ]);
    }
}
