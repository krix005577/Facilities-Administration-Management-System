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
        Schema::create('facilities', function (Blueprint $table) {
            $table->id();

            $table->string('facility_code')->unique();
            $table->string('name');

            $table->string('category');

            $table->text('description')->nullable();
            $table->string('location')->nullable();

            $table->unsignedInteger('capacity')->nullable();

            $table->string('available_hours')->nullable();

            $table->string('equipment')->nullable();

            $table->string('image_path')->nullable();

            $table->string('status')->default('Available');

            $table->boolean('is_archived')->default(false);

            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('facilities');
    }
};
