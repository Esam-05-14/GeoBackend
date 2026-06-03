<?php

use App\Http\Controllers\CollectionsController;
use App\Http\Controllers\SavedFactController;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;
use App\Http\Controllers\Auth\GoogleAuthController;

Route::get('/auth/google/redirect', [GoogleAuthController::class, 'redirect']);
Route::get('/auth/google/callback', [GoogleAuthController::class, 'callback']);
// Public routes (if you have any, like public maps or stats, go here)

// Protected routes (User must be logged in via Sanctum)
Route::middleware(['auth:sanctum'])->group(function () {
    
    // Get the authenticated user's profile
    Route::get('/user', function (Request $request) {
        return $request->user();
    });

    // Full CRUD endpoints protected by authentication
    Route::resource('collections', CollectionsController::class);
    Route::resource('saved-facts', SavedFactController::class);

    Route::patch('collections/{id}/reorder', [CollectionsController::class, 'reorder']);
    
});