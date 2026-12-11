<?php

namespace App\Http\Controllers;

use App\Models\PaymentMethod;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Log;
use Illuminate\Validation\Rule;
use Inertia\Inertia;

class PaymentMethodController extends Controller
{
    /**
     * Display a listing of the resource.
     */
    public function index(Request $request)
    {
        $search = $request->search;
        $paymentMethods = PaymentMethod::query()
            ->when($search, function ($query) use ($search) {
                $query->where('name', 'like', "%{$search}%")
                    ->orWhere('type', 'like', "%{$search}%");
            })
            ->latest()
            ->paginate(10)
            ->withQueryString();

        return Inertia::render('payment-methods/index', [
            'paymentMethods' => $paymentMethods->through(fn($method) => [
                'id' => $method->id,
                'name' => $method->name,
                'type' => $method->type,
                'is_active' => (bool) $method->is_active,
                'e_url' => route('payment-methods.edit', $method->id),
                'd_url' => route('payment-methods.destroy', $method->id),
                't_url' => route('payment-methods.toggle-active', $method->id),
            ]),
            'c_url' => route('payment-methods.create'),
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
            'Hanya administrator yang dapat menambah metode pembayaran.'
        );

        return Inertia::render('payment-methods/create');
    }

    /**
     * Store a newly created resource in storage.
     */
    public function store(Request $request)
    {
        abort_unless(
            auth()->user()?->role === 'administrator',
            403,
            'Hanya administrator yang dapat menambah metode pembayaran.'
        );

        // 1. Validasi Input
        $validated = $request->validate([
            'name'      => ['required', 'string', 'max:255', 'unique:payment_methods,name'],
            'type'      => ['required', 'string', 'max:100'],
            'is_active' => ['required', 'boolean'],
        ]);

        try {
            // 2. Simpan Data PaymentMethod Baru
            PaymentMethod::create([
                'name'      => $validated['name'],
                'type'      => $validated['type'],
                'is_active' => $validated['is_active'],
            ]);

            // 3. Redirect ke Halaman Index dengan Flash Message Sukses
            return redirect()->route('payment-methods.index')
                ->with('success', 'Metode pembayaran berhasil ditambahkan.');
        } catch (\Throwable $e) {
            // Log error untuk kebutuhan debugging server
            Log::error('Gagal menambahkan metode pembayaran: ' . $e->getMessage());

            // Return back dengan error message jika terjadi kegagalan database
            return back()
                ->withInput()
                ->with('error', 'Terjadi kesalahan saat menyimpan data metode pembayaran.');
        }
    }

    /**
     * Show the form for editing the specified resource.
     */
    public function edit(PaymentMethod $paymentMethod)
    {
        abort_unless(
            in_array(auth()->user()?->role, ['administrator', 'manager']),
            403,
            'Anda tidak memiliki akses untuk mengedit metode pembayaran.'
        );

        return Inertia::render('payment-methods/edit', [
            'paymentMethod' => [
                'id' => $paymentMethod->id,
                'name' => $paymentMethod->name,
                'type' => $paymentMethod->type,
                'is_active' => (bool) $paymentMethod->is_active,
            ],
        ]);
    }

    /**
     * Update the specified resource in storage.
     */
    public function update(Request $request, PaymentMethod $paymentMethod)
    {
        abort_unless(
            in_array(auth()->user()?->role, ['administrator', 'manager']),
            403,
            'Anda tidak memiliki akses untuk mengubah data metode pembayaran.'
        );

        // 1. Validasi Input
        $validated = $request->validate([
            'name' => [
                'required',
                'string',
                'max:255',
                Rule::unique('payment_methods', 'name')->ignore($paymentMethod->id),
            ],
            'type'      => ['required', 'string', 'max:100'],
            'is_active' => ['required', 'boolean'],
        ]);

        try {
            // 2. Update Data PaymentMethod
            $paymentMethod->update([
                'name'      => $validated['name'],
                'type'      => $validated['type'],
                'is_active' => $validated['is_active'],
            ]);

            // 3. Redirect ke Halaman Index dengan Flash Message Sukses
            return redirect()->route('payment-methods.index')
                ->with('success', 'Data metode pembayaran berhasil diperbarui.');
        } catch (\Throwable $e) {
            // Log error untuk debugging
            Log::error('Gagal memperbarui metode pembayaran: ' . $e->getMessage());

            return back()
                ->withInput()
                ->with('error', 'Terjadi kesalahan saat memperbarui data metode pembayaran.');
        }
    }

    /**
     * Toggle active status of the specified payment method.
     */
    public function toggleActive(PaymentMethod $paymentMethod)
    {
        abort_unless(
            in_array(auth()->user()?->role, ['administrator', 'manager']),
            403,
            'Anda tidak memiliki akses untuk mengubah status metode pembayaran.'
        );

        try {
            $paymentMethod->toggleActive();

            return redirect()
                ->route('payment-methods.index')
                ->with('success', 'Status metode pembayaran berhasil diubah.');
        } catch (\Throwable $e) {
            Log::error('Gagal mengubah status metode pembayaran: ' . $e->getMessage());

            return back()
                ->with('error', 'Terjadi kesalahan saat mengubah status metode pembayaran.');
        }
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy(PaymentMethod $paymentMethod)
    {
        abort_unless(
            in_array(auth()->user()?->role, ['administrator', 'manager']),
            403,
            'Anda tidak memiliki akses untuk menghapus metode pembayaran.'
        );

        try {
            $paymentMethod->delete();

            return redirect()
                ->route('payment-methods.index')
                ->with('success', 'Metode pembayaran berhasil dihapus.');
        } catch (\Throwable $e) {
            Log::error('Gagal menghapus metode pembayaran: ' . $e->getMessage());

            return back()
                ->with('error', 'Terjadi kesalahan saat menghapus data metode pembayaran.');
        }
    }
}