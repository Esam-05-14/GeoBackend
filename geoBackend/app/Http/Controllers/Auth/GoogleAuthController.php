<?php

namespace App\Http\Controllers\Auth;

use App\Http\Controllers\Controller;
use App\Models\User;
use Illuminate\Support\Facades\Auth;
use Laravel\Socialite\Facades\Socialite;

class GoogleAuthController extends Controller
{
    // 1. Redirect the user to Google
    public function redirect()
    {
        return Socialite::driver('google')->stateless()->redirect();
    }

    // 2. Handle the callback from Google
    public function callback()
    {
        try {
            $googleUser = Socialite::driver('google')->stateless()->user();

            // Find existing user or create a new one
            $user = User::updateOrCreate(
                ['email' => $googleUser->getEmail()],
                [
                    'name' => $googleUser->getName(),
                    'google_id' => $googleUser->getId(),
                    'avatar' => $googleUser->getAvatar(),
                    'email_verified_at' => now(),
                ]
            );

            // Log the user in using Sanctum's stateful guard
            Auth::login($user);

            // Redirect back to the React Frontend!
            return redirect(env('FRONTEND_URL') . '/map');

        } catch (\Exception $e) {
            // If something goes wrong, send them back to the login page
            \Illuminate\Support\Facades\Log::error('Google Auth Failed: ' . $e->getMessage());
            
            return redirect(env('FRONTEND_URL') . '/login?error=google_auth_failed');
        }
    }
}