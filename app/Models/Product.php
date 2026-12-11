<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Support\Carbon;
use InvalidArgumentException;

/**
 * @property int $id
 * @property string $sku
 * @property string|null $barcode
 * @property string $name
 * @property float $purchase_price
 * @property float $selling_price
 * @property int $stock_qty
 * @property int $min_stock_alert
 * @property int $category_id
 * @property int $unit_id
 * @property Carbon|null $created_at
 * @property Carbon|null $updated_at
 * @property-read Category $category
 * @property-read Unit $unit
 */
#[Fillable([
    'sku',
    'barcode',
    'name',
    'purchase_price',
    'selling_price',
    'stock_qty',
    'min_stock_alert',
    'category_id',
    'unit_id',
])]
class Product extends Model
{
    use HasFactory;

    /**
     * Get the attributes that should be cast.
     *
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'purchase_price' => 'decimal:2',
            'selling_price' => 'decimal:2',
            'stock_qty' => 'integer',
            'min_stock_alert' => 'integer',
            'category_id' => 'integer',
            'unit_id' => 'integer',
        ];
    }

    /**
     * Get the category that owns the product.
     */
    public function category(): BelongsTo
    {
        return $this->belongsTo(Category::class);
    }

    /**
     * Get the unit that owns the product.
     */
    public function unit(): BelongsTo
    {
        return $this->belongsTo(Unit::class);
    }

    /**
     * Adjust product stock quantity by delta.
     */
    public function adjustStock(int $delta): void
    {
        $newStock = $this->stock_qty + $delta;

        if ($newStock < 0) {
            throw new InvalidArgumentException('Stok produk tidak mencukupi untuk dikurangi.');
        }

        $this->update([
            'stock_qty' => $newStock,
        ]);
    }

    /**
     * Determine whether the product stock is at or below minimum alert level.
     */
    public function isLowStock(): bool
    {
        return $this->stock_qty <= $this->min_stock_alert;
    }
}