<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Facility;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;

class FacilityController extends Controller
{
    /**
     * Display a listing of the resource.
     */
    public function index()
    {
        $facilities = Facility::where('is_archived', false)
            ->orderBy('created_at', 'desc')
            ->get();

        return response()->json($facilities);
    }

    /**
     * Store a newly created resource in storage.
     */
    public function store(Request $request)
    {
        $validated = $request->validate([
            'facility_code' => 'nullable|string|max:50|unique:facilities,facility_code',
            'name' => 'required|string|max:255',
            'category' => 'required|string|max:100',
            'description' => 'nullable|string',
            'location' => 'nullable|string|max:255',
            'capacity' => 'nullable|integer|min:1',
            'available_hours' => 'nullable|string|max:255',
            'equipment' => 'nullable|string|max:255',
            'image' => 'nullable|image|max:5120',
            'status' => 'nullable|in:Available,Under Maintenance,Unavailable',
        ]);

        if ($request->hasFile('image')) {
            $validated['image_path'] = $request
                ->file('image')
                ->store('facilities', 'public');
        }

        unset($validated['image']);

        if (empty($validated['facility_code'])) {
            $lastFacility = Facility::orderBy('id', 'desc')->first();

            $nextNumber = $lastFacility
                ? $lastFacility->id + 1
                : 1;

            $validated['facility_code'] =
                'FAC-' . str_pad($nextNumber, 3, '0', STR_PAD_LEFT);
        }

        $facility = Facility::create($validated);

        return response()->json([
            'message' => 'Facility created successfully.',
            'data' => $facility,
        ], 201);
    }

    /**
     * Display the specified resource.
     */
    public function show(Facility $facility)
    {
        if ($facility->is_archived) {
            return response()->json([
                'message' => 'Facility not found.'
            ], 404);
        }

        return response()->json($facility);
    }

    /**
     * Update the specified resource in storage.
     */
    public function update(Request $request, Facility $facility)
    {
        if ($facility->is_archived) {
            return response()->json([
                'message' => 'Facility not found.'
            ], 404);
        }

        $validated = $request->validate([
            'name' => 'sometimes|required|string|max:255',
            'description' => 'nullable|string',
            'capacity' => 'nullable|integer|min:1',
            'available_hours' => 'nullable|string|max:255',
            'image' => 'nullable|image|max:5120',
            'status' => 'nullable|in:Available,Under Maintenance,Unavailable',
        ]);

        if ($request->hasFile('image')) {

            // Delete old image if it exists
            if ($facility->image_path) {
                Storage::disk('public')->delete($facility->image_path);
            }

            // Store new image
            $validated['image_path'] = $request
                ->file('image')
                ->store('facilities', 'public');
        }

        unset($validated['image']);

        $facility->update($validated);

        return response()->json([
            'message' => 'Facility updated successfully.',
            'data' => $facility->fresh(),
        ]);
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy(Facility $facility)
    {
        if ($facility->is_archived) {
            return response()->json([
                'message' => 'Facility already archived.'
            ], 404);
        }

        $facility->update([
            'is_archived' => true
        ]);

        return response()->json([
            'message' => 'Facility archived successfully.'
        ]);
    }
}
