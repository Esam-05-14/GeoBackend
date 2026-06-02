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

        // Fixed syntax: ->update() instead of ::update()
        // No need to pass user_id again, it's already there
        $collection->update($validated);

        return response()->json([
            'message' => "Successfully updated collection {$id}",
            'data' => $collection
        ], 200);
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