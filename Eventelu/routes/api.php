<?php

use App\Http\Controllers\AuthController;
use App\Http\Controllers\EventController;
use App\Http\Controllers\EventRegistrationController;
use App\Http\Controllers\ExternalOrganizerController;
use App\Http\Controllers\InternalOrganizerController;
use App\Http\Controllers\UserController;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;

/*
|--------------------------------------------------------------------------
| API Routes
|--------------------------------------------------------------------------
|
| Here is where you can register API routes for your application. These
| routes are loaded by the RouteServiceProvider within a group which
| is assigned the "api" middleware group. Enjoy building your API!
|
*/

// --- PUBLIC ROUTES (Bisa diakses tanpa login) ---

// Auth
Route::post('/register', [AuthController::class, 'register']);
Route::post('/login', [AuthController::class, 'login']);

// Landing Page: Daftar Event & Detail Event terbuka untuk umum
Route::get('events', [EventController::class, 'index']);
Route::get('events/{event}', [EventController::class, 'show']);


// --- PROTECTED ROUTES (Harus Login) ---
Route::middleware('auth:sanctum')->group(function () {
    
    // Route User (Wajib ada untuk Header Dashboard)
    Route::get('/user', function (Request $request) {
        return $request->user();
    });

    Route::get('/my-events', [EventController::class, 'myEvents']);
    Route::get('/my-tickets', [EventRegistrationController::class, 'myTickets']);
    Route::post('/logout', [AuthController::class, 'logout']);

    // Admin: Manajemen User
    Route::middleware('role:admin')->group(function () {
        Route::apiResource('users', UserController::class)->except(['store']);
    });

    // Manajemen Event (Create, Update, Delete)
    // Note: 'participant' ditambahkan sementara agar kamu bisa tes buat event
    Route::middleware('role:admin,organizer,participant')->group(function () {
        Route::post('events', [EventController::class, 'store']);
        Route::put('events/{event}', [EventController::class, 'update']);
        Route::delete('events/{event}', [EventController::class, 'destroy']);
    });

    // Pendaftaran Event
    Route::prefix('events/{event}/registrations')->group(function () {
        Route::get('/', [EventRegistrationController::class, 'index']);
        Route::post('/', [EventRegistrationController::class, 'store']);
        Route::get('/{user}', [EventRegistrationController::class, 'show']);
        Route::delete('/{user}', [EventRegistrationController::class, 'destroy']);
    });

    // Internal Organizer Registration
    Route::prefix('internal-organizers')->group(function () {
        Route::post('/', [InternalOrganizerController::class, 'store'])->middleware('role:participant');

        Route::middleware('role:admin')->group(function () {
            Route::get('/', [InternalOrganizerController::class, 'index']);
            Route::get('/{id}', [InternalOrganizerController::class, 'show']);
            Route::patch('/{id}', [InternalOrganizerController::class, 'update']);
        });
    });

    // External Organizer Registration
    Route::prefix('external-organizers')->group(function () {
        Route::post('/', [ExternalOrganizerController::class, 'store'])->middleware('role:participant');

        Route::middleware('role:admin')->group(function () {
            Route::get('/', [ExternalOrganizerController::class, 'index']);
            Route::get('/{id}', [ExternalOrganizerController::class, 'show']);
            Route::patch('/{id}', [ExternalOrganizerController::class, 'update']);
        });
    });
});