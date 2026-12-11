<?php

namespace App\Http\Controllers;

use App\Models\Tax;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Log;
use Illuminate\Validation\Rule;
use Inertia\Inertia;

class TaxController extends Controller
{
    /**
     * Display a listing of the resource.
     */
    public function index(Request $request)
    {
        $search = $request->search;
        $taxes = Tax::query()
            ->when($search, function ($query) use ($search) {
                $query->where('name', 'like', "%{$search}%");
            })
            ->latest()
            ->paginate(10)
            ->withQueryString();

        return Inertia::render('taxes/index', [
            'taxes' => $taxes->through(fn($tax) => [
                'id' => $tax->id,
                'name' => $tax->name,
                'rate' => (float) $tax->rate,
                'is_active' => (bool) $tax->is_active,
                'e_url' => route('taxes.edit', $tax->id),
                'd_url' => route('taxes.destroy', $tax->id),
            ]),
            'c_url' => route('taxes.create'),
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
            'Hanya administrator yang dapat menambah pajak.'
        );

        return Inertia::render('taxes/create');
    }

    /**
     * Store a newly created resource in storage.
     */
    public function store(Request $request)
    {
        abort_unless(
            auth()->user()?->role === 'administrator',
            403,
            'Hanya administrator yang dapat menambah pajak.'
        );

        // 1. Validasi Input
        $validated = $request->validate([
            'name'      => ['required', 'string', 'max:255', 'unique:taxes,name'],
            'rate'      => ['required', 'numeric', 'min:0', 'max:100'],
            'is_active' => ['required', 'boolean'],
        ]);

        try {
            // 2. Simpan Data Tax Baru
            Tax::create([
                'name'      => $validated['name'],
                'rate'      => $validated['rate'],
                'is_active' => $validated['is_active'],
            ]);

            // 3. Redirect ke Halaman Index dengan Flash Message Sukses
            return redirect()->route('taxes.index')
                ->with('success', 'Data pajak berhasil ditambahkan.');
        } catch (\Throwable $e) {
            // Log error untuk kebutuhan debugging server
            Log::error('Gagal menambahkan pajak: ' . $e->getMessage());

            // Return back dengan error message jika terjadi kegagalan database
            return back()
                ->withInput()
                ->with('error', 'Terjadi kesalahan saat menyimpan data pajak.');
        }
    }

    /**
     * Show the form for editing the specified resource.
     */
    public function edit(Tax $tax)
    {
        abort_unless(
            in_array(auth()->user()?->role, ['administrator', 'manager']),
            403,
            'Anda tidak memiliki akses untuk mengedit pajak.'
        );

        return Inertia::render('taxes/edit', [
            'tax' => [
                'id' => $tax->id,
                'name' => $tax->name,
                'rate' => (float) $tax->rate,
                'is_active' => (bool) $tax->is_active,
            ],
        ]);
    }

    /**
     * Update the specified resource in storage.
     */
    public function update(Request $request, Tax $tax)
    {
        abort_unless(
            in_array(auth()->user()?->role, ['administrator', 'manager']),
            403,
            'Anda tidak memiliki akses untuk mengubah data pajak.'
        );

        // 1. Validasi Input
        $validated = $request->validate([
            'name' => [
                'required',
                'string',
                'max:255',
                Rule::unique('taxes', 'name')->ignore($tax->id),
            ],
            'rate'      => ['required', 'numeric', 'min:0', 'max:100'],
            'is_active' => ['required', 'boolean'],
        ]);

        try {
            // 2. Update Data Tax
            $tax->update([
                'name'      => $validated['name'],
                'rate'      => $validated['rate'],
                'is_active' => $validated['is_active'],
            ]);

            // 3. Redirect ke Halaman Index dengan Flash Message Sukses
            return redirect()->route('taxes.index')
                ->with('success', 'Data pajak berhasil diperbarui.');
        } catch (\Throwable $e) {
            // Log error untuk debugging
            Log::error('Gagal memperbarui pajak: ' . $e->getMessage());

            return back()
                ->withInput()
                ->with('error', 'Terjadi kesalahan saat memperbarui data pajak.');
        }
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy(Tax $tax)
    {
        abort_unless(
            in_array(auth()->user()?->role, ['administrator', 'manager']),
            403,
            'Anda tidak memiliki akses untuk menghapus pajak.'
        );

        try {
            $tax->delete();

            return redirect()
                ->route('taxes.index')
                ->with('success', 'Data pajak berhasil dihapus.');
        } catch (\Throwable $e) {
            Log::error('Gagal menghapus pajak: ' . $e->getMessage());

            return back()
                ->with('error', 'Terjadi kesalahan saat menghapus data pajak.');
        }
    }
}