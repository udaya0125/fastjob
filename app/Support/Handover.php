<?php

namespace App\Support;

use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\Request;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\Rule;

class Handover
{
    private const SCOPES = ['all', 'new', 'archived'];

    private const SESSION_KEY = 'handover.scope';

    public function date(): ?string
    {
        return DB::table('handover_settings')->where('id', 1)->value('handover_date');
    }

    public function setDate(?string $date): void
    {
        DB::table('handover_settings')->upsert(
            [['id' => 1, 'handover_date' => $date]],
            ['id'],
            ['handover_date'],
        );
    }

    public function view(Request $request): array
    {
        $date = $this->date();

        return [
            'date' => $date,
            'scope' => $date === null ? 'all' : $request->session()->get(self::SESSION_KEY, 'new'),
        ];
    }

    public function select(Request $request): void
    {
        $validated = $request->validate(['scope' => ['required', Rule::in(self::SCOPES)]]);

        if ($this->date() !== null) {
            $request->session()->put(self::SESSION_KEY, $validated['scope']);
        }
    }

    public function filter(Builder $query, Request $request, string $column = 'date'): Builder
    {
        $validated = $request->validate(['data_scope' => ['sometimes', 'required', Rule::in(self::SCOPES)]]);
        $scope = $validated['data_scope'] ?? 'all';

        if ($scope === 'all' || ($date = $this->date()) === null) {
            return $query;
        }

        $cutoff = $column === 'created_at'
            ? Carbon::parse($date, 'Asia/Kathmandu')->utc()->toDateTimeString()
            : $date;

        return $query->where($column, $scope === 'new' ? '>=' : '<', $cutoff);
    }
}
