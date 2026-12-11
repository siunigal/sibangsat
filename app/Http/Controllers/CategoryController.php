<?php

namespace App\Http\Controllers;

use App\Models\Category;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Log;
use Illuminate\Validation\Rule;
use Inertia\Inertia;

class CategoryController extends Controller
{
    /**
     * Display a listing of the resource.
     */
    public function index(Request $request)
    {
        $search = $request->search;
        $categories = Category::query()
            ->when($search, function ($query) use ($search) {
                $query->where('name', 'like', "%{$search}%");
            })
            ->latest()
            ->paginate(10)
            ->withQueryString();

        return Inertia::render('categories/index', [
            'categories' => $categories->through(fn($category) => [
                'id' => $category->id,
                'name' => $category->name,
                'e_url' => route('categories.edit', $category->id),
                'd_url' => route('categories.destroy', $category->id),
            ]),
            'c_url' => route('categories.create'),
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
            'Hanya administrator yang dapat menambah kategori.'
        );

        return Inertia::render('categories/create');
    }

    /**
     * Store a newly created resource in storage.
     */
    public function store(Request $request)
    {
        abort_unless(
            auth()->user()?->role === 'administrator',
            403,
            'Hanya administrator yang dapat menambah kategori.'
        );

        // 1. Validasi Input
        $validated = $request->validate([
            'name' => ['required', 'string', 'max:255', 'unique:categories,name'],
        ]);

        try {
            // 2. Simpan Data Category Baru
            Category::create([
                'name' => $validated['name'],
            ]);

            // 3. Redirect ke Halaman Index dengan Flash Message Sukses
            return redirect()->route('categories.index')
                ->with('success', 'Kategori berhasil ditambahkan.');
        } catch (\Throwable $e) {
            // Log error untuk kebutuhan debugging server
            Log::error('Gagal menambahkan kategori: ' . $e->getMessage());

            // Return back dengan error message jika terjadi kegagalan database
            return back()
                ->withInput()
                ->with('error', 'Terjadi kesalahan saat menyimpan data kategori.');
        }
    }

    /**
     * Show the form for editing the specified resource.
     */
    public function edit(Category $category)
    {
        abort_unless(
            in_array(auth()->user()?->role, ['administrator', 'manager']),
            403,
            'Anda tidak memiliki akses untuk mengedit kategori.'
        );

        return Inertia::render('categories/edit', [
            'category' => $category,
        ]);
    }

    /**
     * Update the specified resource in storage.
     */
    public function update(Request $request, Category $category)
    {
        abort_unless(
            in_array(auth()->user()?->role, ['administrator', 'manager']),
            403,
            'Anda tidak memiliki akses untuk mengubah data kategori.'
        );

        // 1. Validasi Input
        $validated = $request->validate([
            'name' => [
                'required',
                'string',
                'max:255',
                Rule::unique('categories', 'name')->ignore($category->id),
            ],
        ]);

        try {
            // 2. Update Data Category
            $category->update([
                'name' => $validated['name'],
            ]);

            // 3. Redirect ke Halaman Index dengan Flash Message Sukses
            return redirect()->route('categories.index')
                ->with('success', 'Data kategori berhasil diperbarui.');
        } catch (\Throwable $e) {
            // Log error untuk debugging
            Log::error('Gagal memperbarui kategori: ' . $e->getMessage());

            return back()
                ->withInput()
                ->with('error', 'Terjadi kesalahan saat memperbarui data kategori.');
        }
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy(Category $category)
    {
        abort_unless(
            in_array(auth()->user()?->role, ['administrator', 'manager']),
            403,
            'Anda tidak memiliki akses untuk menghapus kategori.'
        );

        try {
            $category->delete();

            return redirect()
                ->route('categories.index')
                ->with('success', 'Kategori berhasil dihapus.');
        } catch (\Throwable $e) {
            Log::error('Gagal menghapus kategori: ' . $e->getMessage());

            return back()
                ->with('error', 'Terjadi kesalahan saat menghapus data kategori.');
        }
    }
}