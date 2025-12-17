<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Event extends Model
{
    use HasFactory;

    protected $fillable = [
        'organizer_id',
        'title',
        'poster',
        'description',
        'location',
        'start_time',
        'quota',
        'is_free',
        'htm',
    ];

    // Relasi ke User (Pembuat Event)
    public function organizer()
    {
        return $this->belongsTo(User::class, 'organizer_id');
    }

    // --- TAMBAHAN BARU: Relasi ke Pendaftaran ---
    public function registrations()
    {
        return $this->hasMany(EventRegistration::class);
    }
}