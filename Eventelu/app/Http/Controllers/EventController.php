<?php

namespace App\Http\Controllers;

use App\Models\Event;
use Illuminate\Http\Request;
use App\Http\Controllers\Controller;

class EventController extends Controller
{
    public function index()
    {
        $events = Event::select(
                'id',
                'title',
                'poster',
                'is_free',
                'htm',
                'location',
                'start_time'
            )
            ->orderBy('start_time', 'asc')
            ->get()
            ->map(function ($event) {
                return [
                    'id' => $event->id,
                    'title' => $event->title,
                    'poster' => $event->poster,
                    'is_free' => $event->is_free,
                    'htm' => $event->htm,
                    'location' => $event->location,
                    'schedule' => \Carbon\Carbon::parse($event->start_time)->format('d M Y H:i'),
                ];
            });

        return response()->json($events);
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'title' => 'required|string|max:255',
            'poster' => 'nullable|image|mimes:jpg,jpeg,png|max:2048',
            'description' => 'nullable|string',
            'location' => 'nullable|string',
            'start_time' => 'required|date',
            'quota' => 'nullable|integer|min:1',
            'is_free' => 'required|boolean',
            'htm' => 'nullable|integer|min:0',
        ]);

        if ($request->hasFile('poster')) {
            $validated['poster'] = $request->file('poster')->store('event_posters', 'public');
        }

        $validated['organizer_id'] = $request->user()->id;

        $event = Event::create($validated);

        return response()->json([
            'message' => 'Event created successfully',
            'data' => $event,
        ], 201);
    }

    public function show(Event $event)
    {
        return response()->json(
            $event->load(['organizer', 'registrations'])
        );
    }

    public function update(Request $request, Event $event)
    {
        $this->authorize('update', $event);

        $validated = $request->validate([
            'title' => 'sometimes|required|string|max:255',
            'poster' => 'nullable|image|mimes:jpg,jpeg,png|max:2048',
            'description' => 'nullable|string',
            'location' => 'nullable|string',
            'start_time' => 'sometimes|required|date',
            'quota' => 'nullable|integer|min:1',
            'is_free' => 'sometimes|required|boolean',
            'htm' => 'nullable|integer|min:0',
        ]);

        if ($request->hasFile('poster')) {
            $validated['poster'] = $request->file('poster')->store('event_posters', 'public');
        }

        $event->update($validated);

        return response()->json([
            'message' => 'Event updated successfully',
            'data' => $event,
        ]);
    }

    public function destroy(Event $event)
    {
        $this->authorize('delete', $event);

        $event->delete();

        return response()->json([
            'message' => 'Event deleted successfully',
        ], 200);
    }

    public function myEvents(Request $request)
    {
        $events = Event::where('organizer_id', $request->user()->id)
            ->latest()
            ->get();

        return response()->json($events);
    }
}
