<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Customer extends Model
{
    protected $fillable = [
        'name',
        'reference_by',
        'permanent_address',
        'temporary_address',
        'contact_number',
        'experience',
        'interested_in',
        'date_of_birth',
        'father_name',
        'nationality',
        'gender',
        'religion',
        'marital_status',
        'citizenship_number',
        'license_number',
    ];


    public function educations(): HasMany
    {
        return $this->hasMany(CustomerEducation::class);
    }
}
