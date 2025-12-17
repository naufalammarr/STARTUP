<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use App\Models\ExternalOrganizer;
use App\Http\Controllers\Controller;

class ExternalOrganizerController extends Controller
{
    public function store(Request $request)
    {
        $request->validate([
            'organization_name' => 'required|string',
            'phone_number' => 'required|string',
            'proposal' => 'required|file|mimes:pdf',
            'identity' => 'required|file|mimes:jpg,png,pdf',
        ]);

        $proposal = $request->file('proposal')->store('proposal', 'public');
        $identity = $request->file('identity')->store('identity', 'public');

        $data = ExternalOrganizer::create([
            'user_id' => $request->user()->id,
            'organization_name' => $request->organization_name,
            'phone_number' => $request->phone_number,
            'proposal_path' => $proposal,
            'identity_path' => $identity,
        ]);

        return response()->json([
            'message' => 'External organizer submission created',
            'data' => $data,
        ], 201);
    }

    public function index()
    {
        return response()->json(
            ExternalOrganizer::with('user')->get()
        );
    }

    public function show($id)
    {
        return response()->json(
            ExternalOrganizer::with('user')->findOrFail($id)
        );
    }

    public function update(Request $request, $id)
    {
        $request->validate([
            'status' => 'required|in:approved,rejected',
            'admin_note' => 'nullable|string',
        ]);

        $org = ExternalOrganizer::findOrFail($id);
        $org->update($request->only('status', 'admin_note'));

        if ($request->status === 'approved') {
            $org->user->update(['role' => 'organizer']);
        }

        return response()->json([
            'message' => 'External organizer status updated',
        ]);
    }
}

