<?php
namespace App\Http\Controllers;

use App\Models\User;
use App\Models\Event;
use Illuminate\Http\Request;
use App\Models\EventRegistration;
use App\Http\Controllers\Controller;

class EventRegistrationController extends Controller
{
    public function index(Event $event, Request $request)
    {
        $user = $request->user();

        if (
            $user->role !== 'admin' &&
            ! ($user->role === 'organizer' && $event->organizer_id === $user->id)
        ) {
            return response()->json(['message' => 'Unauthorized'], 403);
        }

        $registrations = $event->registrations()
            ->with('user:id,name')
            ->get()
            ->map(function ($reg) {
                return [
                    'id'   => $reg->id,
                    'name' => $reg->user->name,
                ];
            });

        return response()->json($registrations);
    }

    public function store(Request $request, Event $event)
    {
        if ($event->quota && $event->registrations()->count() >= $event->quota) {
            return response()->json(['message' => 'Event quota reached'], 400);
        }

        $userId = $request->user()->id;

        if ($event->registrations()->where('user_id', $userId)->exists()) {
            return response()->json(['message' => 'Already registered'], 400);
        }

        $validated = $request->validate([
            'payment_proof' => $event->is_free
                ? 'nullable'
                : 'required|file|mimes:jpg,jpeg,png,pdf|max:2048',
        ]);

        $paymentProofPath = null;

        if (! $event->is_free && $request->hasFile('payment_proof')) {
            $paymentProofPath = $request->file('payment_proof')->store('payment_proofs', 'public');
        }

        $registration = $event->registrations()->create([
            'user_id'            => $userId,
            'payment_proof_path' => $paymentProofPath,
        ]);

        return response()->json([
            'message' => 'Successfully registered to event',
            'data'    => $registration,
        ], 201);
    }

    public function show(Event $event, User $user, Request $request)
    {
        $auth = $request->user();

        if (
            $auth->role !== 'admin' &&
            ! ($auth->role === 'organizer' && $event->organizer_id === $auth->id)
        ) {
            return response()->json(['message' => 'Unauthorized'], 403);
        }

        $registration = EventRegistration::where('event_id', $event->id)
            ->where('user_id', $user->id)
            ->firstOrFail();

        $data = [
            'name'  => $user->name,
            'email' => $user->email,
        ];

        if (! $event->is_free) {
            $data['payment_proof'] = $registration->payment_proof_path;
        }

        return response()->json($data);
    }

    public function destroy(Event $event, User $user, Request $request)
    {
        $auth = $request->user();

        if (
            $auth->role !== 'admin' &&
            ! ($auth->role === 'organizer' && $event->organizer_id === $auth->id)
        ) {
            return response()->json(['message' => 'Unauthorized'], 403);
        }

        $registration = EventRegistration::where('event_id', $event->id)
            ->where('user_id', $user->id)
            ->firstOrFail();

        $registration->delete();

        return response()->json([
            'message' => 'Registration deleted successfully',
        ]);
    }

    public function myTickets(Request $request)
    {
        $tickets = \App\Models\EventRegistration::with('event') // Ambil sekalian data event-nya
            ->where('user_id', $request->user()->id)
            ->latest()
            ->get();

        return response()->json($tickets);
    }

}
