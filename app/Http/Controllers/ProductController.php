<?php

namespace App\Http\Controllers;

use App\Models\Category;
use App\Models\Product;
use App\Models\Unit;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Log;
use Illuminate\Validation\Rule;
use Inertia\Inertia;

class ProductController extends Controller
{
    /**
     * Display a listing of the resource.
     */
    public function index(Request $request)
    {
        $search = $request->search;
        $products = Product::query()
            ->with(['category', 'unit'])
            ->when($search, function ($query) use ($search) {
                $query->where('name', 'like', "%{$search}%")
                    ->orWhere('sku', 'like', "%{$search}%")
                    ->orWhere('barcode', 'like', "%{$search}%");
            })
            ->latest()
            ->paginate(10)
            ->withQueryString();

        return Inertia::render('products/index', [
            'products' => $products->through(fn($product) => [
                'id' => $product->id,
                'sku' => $product->sku,
                'barcode' => $product->barcode,
                'name' => $product->name,
                'purchase_price' => (float) $product->purchase_price,
                'selling_price' => (float) $product->selling_price,
                'stock_qty' => $product->stock_qty,
                'min_stock_alert' => $product->min_stock_alert,
                'is_low_stock' => $product->isLowStock(),
                'category_name' => $product->category?->name ?? '-',
                'unit_symbol' => $product->unit?->symbol ?? '',
                'e_url' => route('products.edit', $product->id),
                'd_url' => route('products.destroy', $product->id),
            ]),
            'c_url' => route('products.create'),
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
            'Hanya administrator yang dapat menambah produk.'
        );

        return Inertia::render('products/create', [
            'categories' => Category::select('id', 'name')->orderBy('name')->get(),
            'units' => Unit::select('id', 'name', 'symbol')->orderBy('name')->get(),
        ]);
    }

    /**
     * Store a newly created resource in storage.
     */
    public function store(Request $request)
    {
        abort_unless(
            auth()->user()?->role === 'administrator',
            403,
            'Hanya administrator yang dapat menambah produk.'
        );

        // 1. Validasi Input
        $validated = $request->validate([
            'sku'             => ['required', 'string', 'max:100', 'unique:products,sku'],
            'barcode'         => ['nullable', 'string', 'max:100', 'unique:products,barcode'],
            'name'            => ['required', 'string', 'max:255'],
            'purchase_price'  => ['required', 'numeric', 'min:0'],
            'selling_price'   => ['required', 'numeric', 'min:0'],
            'stock_qty'       => ['required', 'integer', 'min:0'],
            'min_stock_alert' => ['required', 'integer', 'min:0'],
            'category_id'     => ['required', 'integer', 'exists:categories,id'],
            'unit_id'         => ['required', 'integer', 'exists:units,id'],
        ]);

        try {
            // 2. Simpan Data Product Baru
            Product::create([
                'sku'             => $validated['sku'],
                'barcode'         => $validated['barcode'] ?: null,
                'name'            => $validated['name'],
                'purchase_price'  => $validated['purchase_price'],
                'selling_price'   => $validated['selling_price'],
                'stock_qty'       => $validated['stock_qty'],
                'min_stock_alert' => $validated['min_stock_alert'],
                'category_id'     => $validated['category_id'],
                'unit_id'         => $validated['unit_id'],
            ]);

            // 3. Redirect ke Halaman Index dengan Flash Message Sukses
            return redirect()->route('products.index')
                ->with('success', 'Produk berhasil ditambahkan.');
        } catch (\Throwable $e) {
            // Log error untuk kebutuhan debugging server
            Log::error('Gagal menambahkan produk: ' . $e->getMessage());

            // Return back dengan error message jika terjadi kegagalan database
            return back()
                ->withInput()
                ->with('error', 'Terjadi kesalahan saat menyimpan data produk.');
        }
    }

    /**
     * Show the form for editing the specified resource.
     */
    public function edit(Product $product)
    {
        abort_unless(
            in_array(auth()->user()?->role, ['administrator', 'manager']),
            403,
            'Anda tidak memiliki akses untuk mengedit produk.'
        );

        return Inertia::render('products/edit', [
            'product' => [
                'id' => $product->id,
                'sku' => $product->sku,
                'barcode' => $product->barcode,
                'name' => $product->name,
                'purchase_price' => (float) $product->purchase_price,
                'selling_price' => (float) $product->selling_price,
                'stock_qty' => $product->stock_qty,
                'min_stock_alert' => $product->min_stock_alert,
                'category_id' => $product->category_id,
                'unit_id' => $product->unit_id,
            ],
            'categories' => Category::select('id', 'name')->orderBy('name')->get(),
            'units' => Unit::select('id', 'name', 'symbol')->orderBy('name')->get(),
        ]);
    }

    /**
     * Update the specified resource in storage.
     */
    public function update(Request $request, Product $product)
    {
        abort_unless(
            in_array(auth()->user()?->role, ['administrator', 'manager']),
            403,
            'Anda tidak memiliki akses untuk mengubah data produk.'
        );

        // 1. Validasi Input
        $validated = $request->validate([
            'sku' => [
                'required',
                'string',
                'max:100',
                Rule::unique('products', 'sku')->ignore($product->id),
            ],
            'barcode' => [
                'nullable',
                'string',
                'max:100',
                Rule::unique('products', 'barcode')->ignore($product->id),
            ],
            'name'            => ['required', 'string', 'max:255'],
            'purchase_price'  => ['required', 'numeric', 'min:0'],
            'selling_price'   => ['required', 'numeric', 'min:0'],
            'stock_qty'       => ['required', 'integer', 'min:0'],
            'min_stock_alert' => ['required', 'integer', 'min:0'],
            'category_id'     => ['required', 'integer', 'exists:categories,id'],
            'unit_id'         => ['required', 'integer', 'exists:units,id'],
        ]);

        try {
            // 2. Update Data Product
            $product->update([
                'sku'             => $validated['sku'],
                'barcode'         => $validated['barcode'] ?: null,
                'name'            => $validated['name'],
                'purchase_price'  => $validated['purchase_price'],
                'selling_price'   => $validated['selling_price'],
                'stock_qty'       => $validated['stock_qty'],
                'min_stock_alert' => $validated['min_stock_alert'],
                'category_id'     => $validated['category_id'],
                'unit_id'         => $validated['unit_id'],
            ]);

            // 3. Redirect ke Halaman Index dengan Flash Message Sukses
            return redirect()->route('products.index')
                ->with('success', 'Data produk berhasil diperbarui.');
        } catch (\Throwable $e) {
            // Log error untuk debugging
            Log::error('Gagal memperbarui produk: ' . $e->getMessage());

            return back()
                ->withInput()
                ->with('error', 'Terjadi kesalahan saat memperbarui data produk.');
        }
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy(Product $product)
    {
        abort_unless(
            in_array(auth()->user()?->role, ['administrator', 'manager']),
            403,
            'Anda tidak memiliki akses untuk menghapus produk.'
        );

        try {
            $product->delete();

            return redirect()
                ->route('products.index')
                ->with('success', 'Produk berhasil dihapus.');
        } catch (\Throwable $e) {
            Log::error('Gagal menghapus produk: ' . $e->getMessage());

            return back()
                ->with('error', 'Produk tidak dapat dihapus karena masih digunakan dalam transaksi.');
        }
    }
}