<?php

namespace App\Http\Controllers;

use App\Models\Unit;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Log;
use Illuminate\Validation\Rule;
use Inertia\Inertia;

class UnitController extends Controller
{
    /**
     * Display a listing of the resource.
     */
    public function index(Request $request)
    {
        $search = $request->search;
        $units = Unit::query()
            ->when($search, function ($query) use ($search) {
                $query->where('name', 'like', "%{$search}%")
                    ->orWhere('symbol', 'like', "%{$search}%");
            })
            ->latest()
            ->paginate(10)
            ->withQueryString();

        return Inertia::render('units/index', [
            'units' => $units->through(fn($unit) => [
                'id' => $unit->id,
                'name' => $unit->name,
                'symbol' => $unit->symbol,
                'e_url' => route('units.edit', $unit->id),
                'd_url' => route('units.destroy', $unit->id),
            ]),
            'c_url' => route('units.create'),
            'filters' => [
                'search' => $search,
            ],
        ]);
    }

    /**
     * Show the form for creating a new resource.
     */
    public function create()
    {
        abort_unless(
            auth()->user()?->role === 'administrator',
            403,
            'Hanya administrator yang dapat menambah satuan.'
        );

        return Inertia::render('units/create');
    }

    /**
     * Store a newly created resource in storage.
     */
    public function store(Request $request)
    {
        abort_unless(
            auth()->user()?->role === 'administrator',
            403,
            'Hanya administrator yang dapat menambah satuan.'
        );

        // 1. Validasi Input
        $validated = $request->validate([
            'name'   => ['required', 'string', 'max:255', 'unique:units,name'],
            'symbol' => ['required', 'string', 'max:50', 'unique:units,symbol'],
        ]);

        try {
            // 2. Simpan Data Unit Baru
            Unit::create([
                'name'   => $validated['name'],
                'symbol' => $validated['symbol'],
            ]);

            // 3. Redirect ke Halaman Index dengan Flash Message Sukses
            return redirect()->route('units.index')
                ->with('success', 'Satuan berhasil ditambahkan.');
        } catch (\Throwable $e) {
            // Log error untuk kebutuhan debugging server
            Log::error('Gagal menambahkan satuan: ' . $e->getMessage());

            // Return back dengan error message jika terjadi kegagalan database
            return back()
                ->withInput()
                ->with('error', 'Terjadi kesalahan saat menyimpan data satuan.');
        }
    }

    /**
     * Show the form for editing the specified resource.
     */
    public function edit(Unit $unit)
    {
        abort_unless(
            in_array(auth()->user()?->role, ['administrator', 'manager']),
            403,
            'Anda tidak memiliki akses untuk mengedit satuan.'
        );

        return Inertia::render('units/edit', [
            'unit' => $unit,
        ]);
    }

    /**
     * Update the specified resource in storage.
     */
    public function update(Request $request, Unit $unit)
    {
        abort_unless(
            in_array(auth()->user()?->role, ['administrator', 'manager']),
            403,
            'Anda tidak memiliki akses untuk mengubah data satuan.'
        );

        // 1. Validasi Input
        $validated = $request->validate([
            'name' => [
                'required',
                'string',
                'max:255',
                Rule::unique('units', 'name')->ignore($unit->id),
            ],
            'symbol' => [
                'required',
                'string',
                'max:50',
                Rule::unique('units', 'symbol')->ignore($unit->id),
            ],
        ]);

        try {
            // 2. Update Data Unit
            $unit->update([
                'name'   => $validated['name'],
                'symbol' => $validated['symbol'],
            ]);

            // 3. Redirect ke Halaman Index dengan Flash Message Sukses
            return redirect()->route('units.index')
                ->with('success', 'Data satuan berhasil diperbarui.');
        } catch (\Throwable $e) {
            // Log error untuk debugging
            Log::error('Gagal memperbarui satuan: ' . $e->getMessage());

            return back()
                ->withInput()
                ->with('error', 'Terjadi kesalahan saat memperbarui data satuan.');
        }
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy(Unit $unit)
    {
        abort_unless(
            in_array(auth()->user()?->role, ['administrator', 'manager']),
            403,
            'Anda tidak memiliki akses untuk menghapus satuan.'
        );

        try {
            $unit->delete();

            return redirect()
                ->route('units.index')
                ->with('success', 'Satuan berhasil dihapus.');
        } catch (\Throwable $e) {
            Log::error('Gagal menghapus satuan: ' . $e->getMessage());

            return back()
                ->with('error', 'Terjadi kesalahan saat menghapus data satuan.');
        }
    }
}