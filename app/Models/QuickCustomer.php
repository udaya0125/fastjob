<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class QuickCustomer extends Model
{
    protected $fillable = ['name', 'phone_number', 'interested_in', 'remarks'];
}
