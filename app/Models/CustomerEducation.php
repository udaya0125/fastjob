<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class CustomerEducation extends Model
{
    protected $fillable = [
        'customer_id',
        'level',
        'name_of_board',
        'passed_year',
        'gpa',
        'remarks',
    ];

    public function customer(): BelongsTo
    {
        return $this->belongsTo(Customer::class);
    }
}
