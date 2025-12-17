<?php

namespace App\Policies;

use App\Models\Event;
use App\Models\User;
use Illuminate\Auth\Access\HandlesAuthorization;

class EventPolicy
{
    use HandlesAuthorization;

    public function update(User $user, Event $event)
    {
        if ($user->role === 'admin') {
            return true;
        }

        return $user->role === 'organizer' && $event->organizer_id === $user->id;
    }

    public function delete(User $user, Event $event)
    {
        if ($user->role === 'admin') {
            return true;
        }

        return $user->role === 'organizer' && $event->organizer_id === $user->id;
    }
}
