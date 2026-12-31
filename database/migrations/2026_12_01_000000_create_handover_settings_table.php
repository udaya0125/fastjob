<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('handover_settings', function (Blueprint $table) {
            $table->unsignedTinyInteger('id')->primary();
            $table->date('handover_date')->nullable();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('handover_settings');
    }
};
