<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use App\Models\InternalOrganizer;
use App\Http\Controllers\Controller;

class InternalOrganizerController extends Controller
{
    public function index()
    {
        return response()->json(
            InternalOrganizer::with('user')->get()
        );
    }

    public function store(Request $request)
    {
        $request->validate([
            'nim' => 'required|string',
            'campus_email' => 'required|email',
            'ktm' => 'required|image|max:2048',
        ]);

        $ktm = $request->file('ktm')->store('ktm', 'public');

        $data = InternalOrganizer::create([
            'user_id' => $request->user()->id,
            'nim' => $request->nim,
            'campus_email' => $request->campus_email,
            'ktm_path' => $ktm,
        ]);

        return response()->json([
            'message' => 'Internal organizer submission created',
            'data' => $data,
        ], 201);
    }

    public function show($id)
    {
        return response()->json(
            InternalOrganizer::with('user')->findOrFail($id)
        );
    }

    public function update(Request $request, $id)
    {
        $request->validate([
            'status' => 'required|in:approved,rejected',
            'admin_note' => 'nullable|string',
        ]);

        $org = InternalOrganizer::findOrFail($id);
        $org->update($request->only('status', 'admin_note'));

        if ($request->status === 'approved') {
            $org->user->update(['role' => 'organizer']);
        }

        return response()->json([
            'message' => 'Internal organizer status updated',
        ]);
    }
}

