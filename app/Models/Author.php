<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

/**
 * @property int $author_id
 * @property string $name
 * @property string $bio
 */
class Author extends Model
{
    protected $fillable = [
        'name',
        'bio',
    ];

    public function books():hasMany
    {
        return $this->hasMany(Book::class);
    }
}
