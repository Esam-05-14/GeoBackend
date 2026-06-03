<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class SavedFact extends Model
{
    /** @use HasFactory<\Database\Factories\SavedFactFactory> */
    use HasFactory;

    protected $fillable = ['collection_id', 'user_id', 'city_name', 'latitude', 'longitude', 'fact_title', 'fact_snippet', 'display_order', 'photo_url'];

    public function collections(){
        return $this->belongsTo(Collection::class);
    }

    public function user(){
        return $this->belongsTo(User::class);
    }
}
