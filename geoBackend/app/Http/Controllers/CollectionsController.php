<?php

namespace App\Http\Controllers;

use App\Models\Collection;
use Illuminate\Http\Request;

class CollectionsController extends Controller
{
    /**
     * Display a listing of the resource.
     */
    public function index(Request $request)
    {
        $collections = Collection::where('user_id', $request->user()->id)->get();
        
        return response()->json($collections, 200);
    }
    public function show(Request $request, string $id)
{
    $collection = Collection::findOrFail($id);

    if ($collection->user_id !== $request->user()->id) {
        return response()->json(['message' => 'Unauthorized access'], 403);
    }

    // Load the related facts, sorted by your drag-and-drop display order
    $collection->load(['savedFacts' => function ($query) {
        $query->orderBy('display_order', 'asc');
    }]);

    return response()->json($collection, 200);
}

    /**
     * Store a newly created resource in storage.
     */
    public function store(Request $request)
    {
        $validated = $request->validate([
            "title" => "required|string|max:255",
            "description" => "nullable|string|max:1000" // Changed 'text' to 'string'
        ]);

        $collection = Collection::create([
            ...$validated, 
            'user_id' => $request->user()->id
        ]);

        return response()->json([
            'message' => 'Successfully created new collection', // Fixed message
            'data' => $collection
        ], 201);
    }

    /**
     * Update the specified resource in storage.
     */
    public function update(Request $request, string $id)
    {
        $validated = $request->validate([
            "title" => "sometimes|string|max:255",
            "description" => "nullable|string|max:1000" // Changed 'text' to 'string', allowed nullable
        ]);

        // Changed to findOrFail to prevent crashing on invalid IDs
        $collection = Collection::findOrFail($id);

        if ($collection->user_id !== $request->user()->id) {
            return response()->json(['message' => 'Unauthorized access'], 403);
        }

        
        // No need to pass user_id again, it's already there
        $collection->update($validated);

        return response()->json([
            'message' => "Successfully updated collection {$id}",
            'data' => $collection
        ], 200);
    }

    public function reorder(Request $request, string $id)
{
    $collection = Collection::findOrFail($id);

    // Authorization check
    if ($collection->user_id !== $request->user()->id) {
        return response()->json(['message' => 'Unauthorized'], 403);
    }

    $validated = $request->validate([
        'fact_ids' => 'required|array',
        'fact_ids.*' => 'integer|exists:saved_facts,id'
    ]);

    // Loop through the ordered IDs sent by React and update their position
    foreach ($validated['fact_ids'] as $index => $factId) {
        \App\Models\SavedFact::where('id', $factId)
            ->where('collection_id', $collection->id)
            ->update(['display_order' => $index]);
    }

    return response()->json(['message' => 'Order updated successfully'], 200);
}

    /**
     * Remove the specified resource from storage.
     */
    public function destroy(Request $request, string $id)
    {
        $collection = Collection::findOrFail($id);

        if ($collection->user_id !== $request->user()->id) {
            return response()->json(['message' => 'Unauthorized access'], 403);
        }

        $collection->delete();

        return response()->json(['message' => 'Collection deleted successfully'], 200);
    }
}