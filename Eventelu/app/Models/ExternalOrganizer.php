<?php

namespace App\Models;

use App\Models\User;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Factories\HasFactory;

class ExternalOrganizer extends Model
{
    use HasFactory;

    protected $fillable = [
        'user_id',
        'organization_name',
        'phone_number',
        'proposal_path',
        'identity_path',
        'status',
        'admin_note',
    ];

    public function user()
    {
        return $this->belongsTo(User::class);
    }
}
