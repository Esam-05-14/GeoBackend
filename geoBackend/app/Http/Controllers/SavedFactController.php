<?php

namespace App\Http\Controllers;

use App\Models\SavedFact;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;

class SavedFactController extends Controller
{
    /**
     * Display a listing of the resource.
     */
    public function index(Request $request)
    {
    
        $facts = SavedFact::where('user_id', $request->user()->id)->get();
        
        // Return JSON for React
        return response()->json($facts, 200);
    }

    /**
     * Store a newly created resource in storage.
     */
    public function store(Request $request)
    {
        $validated = $request->validate([
            "collection_id" => "required|exists:collections,id", // Ensure the collection exists
            "city_name" => "required|string|max:255",
            "latitude" => "required|numeric",  // Changed to numeric
            "longitude" => "required|numeric",
            "fact_title" => "required|string|max:255",
            "fact_snippet" => "required|string|max:1000",
            "display_order" => "required|integer",
            "photo_url" => "nullable|string" // Needed for your drag-and-drop
        ]);

        $fact = SavedFact::create([
            ...$validated, 
            'user_id' => $request->user()->id
        ]);

        // Return the newly created object and a 201 Created status
        return response()->json([
            'message' => 'Successfully created new SavedFact',
            'data' => $fact
        ], 201);
    }

    /**
     * Update the specified resource in storage.
     */
    public function update(Request $request, string $id)
    {
        // 1. Find the fact or return a 404 error automatically
        $fact = SavedFact::findOrFail($id);

        // 2. AUTHORIZATION: Ensure the user actually owns this fact!
        if ($fact->user_id !== $request->user()->id) {
            return response()->json(['message' => 'Unauthorized access'], 403);
        }

        $validated = $request->validate([
            "city_name" => "sometimes|string|max:255", // 'sometimes' means optional on update
            "latitude" => "sometimes|numeric",
            "longitude" => "sometimes|numeric",
            "fact_title" => "sometimes|string|max:255",
            "fact_snippet" => "sometimes|string|max:1000",
            "photo_url" => "sometimes|string" 
            
        ]);

        // CORRECT: Use ->update(), not ::update() on the instance
        $fact->update($validated);

        return response()->json([
            'message' => "Successfully updated fact {$id}",
            'data' => $fact
        ], 200);
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy(Request $request, string $id)
    {
        $fact = SavedFact::findOrFail($id);

        // AUTHORIZATION: Prevent users from deleting other users' facts
        if ($fact->user_id !== $request->user()->id) {
            return response()->json(['message' => 'Unauthorized access'], 403);
        }

        $fact->delete();

        return response()->json(['message' => 'Fact deleted successfully'], 200);
    }
}