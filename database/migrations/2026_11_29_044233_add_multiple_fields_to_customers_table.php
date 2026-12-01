<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::table('customers', function (Blueprint $table) {
            //
            $table->date('date_of_birth')->nullable()->after('interested_in');
            $table->string('father_name')->nullable()->after('date_of_birth');
            $table->string('nationality')->nullable()->after('father_name');
            $table->string('gender')->nullable()->after('nationality');
            $table->string('religion')->nullable()->after('gender');
            $table->string('marital_status')->nullable()->after('religion');
            $table->string('citizenship_number')->nullable()->after('marital_status');
            $table->string('license_number')->nullable()->after('citizenship_number');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('customers', function (Blueprint $table) {
            //
            $table->dropColumn('date_of_birth');
            $table->dropColumn('father_name');
            $table->dropColumn('nationality');
            $table->dropColumn('gender');
            $table->dropColumn('religion');
            $table->dropColumn('marital_status');
            $table->dropColumn('citizenship_number');
            $table->dropColumn('license_number');
        });
    }
};
