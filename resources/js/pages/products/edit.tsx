import { Head, Link, useForm } from "@inertiajs/react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import { ArrowLeft, Save } from "lucide-react";

type Product = {
    id: number;
    sku: string;
    barcode: string | null;
    name: string;
    purchase_price: number;
    selling_price: number;
    stock_qty: number;
    min_stock_alert: number;
    category_id: number;
    unit_id: number;
};

type CategoryOption = {
    id: number;
    name: string;
};

type UnitOption = {
    id: number;
    name: string;
    symbol: string;
};

interface Props {
    product: Product;
    categories: CategoryOption[];
    units: UnitOption[];
}

export default function ProductsEdit({ product, categories, units }: Props) {
    const { data, setData, put, processing, errors } = useForm({
        sku: product.sku || "",
        barcode: product.barcode || "",
        name: product.name || "",
        purchase_price: product.purchase_price?.toString() ?? "0",
        selling_price: product.selling_price?.toString() ?? "0",
        stock_qty: product.stock_qty?.toString() ?? "0",
        min_stock_alert: product.min_stock_alert?.toString() ?? "0",
        category_id: product.category_id?.toString() ?? "",
        unit_id: product.unit_id?.toString() ?? "",
    });

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        put(`/products/${product.id}`);
    };

    return (
        <>
            <Head title="Edit - Product Management" />
            <div className="flex h-full flex-1 flex-col gap-4 overflow-x-auto rounded-xl p-4">
                <div className="relative min-h-[100vh] flex-1 overflow-hidden rounded-xl border border-sidebar-border/70 p-6 md:min-h-min dark:border-sidebar-border">
                    {/* Header Layout */}
                    <div className="mb-6 flex items-center justify-between border-b border-sidebar-border/70 pb-4 dark:border-sidebar-border">
                        <div>
                            <h2 className="text-lg font-semibold">
                                Edit Produk
                            </h2>
                            <p className="text-sm text-muted-foreground">
                                Perbarui informasi data produk di bawah ini.
                            </p>
                        </div>
                        <Link
                            href={"/products"}
                            className="inline-flex shrink-0 items-center justify-center rounded-md border border-input bg-background px-4 py-2 text-sm font-medium shadow-sm transition-colors hover:bg-accent hover:text-accent-foreground"
                        >
                            <ArrowLeft className="mr-2 h-4 w-4" />
                            Kembali
                        </Link>
                    </div>

                    {/* Form Edit */}
                    <form onSubmit={handleSubmit} className="space-y-4">
                        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                            {/* Field SKU */}
                            <div className="space-y-1.5">
                                <Label>SKU</Label>
                                <Input
                                    type="text"
                                    placeholder="Contoh: PRD-001"
                                    value={data.sku}
                                    onChange={(e) =>
                                        setData("sku", e.target.value)
                                    }
                                />
                                {errors.sku && (
                                    <p className="text-xs text-destructive">
                                        {errors.sku}
                                    </p>
                                )}
                            </div>

                            {/* Field Barcode */}
                            <div className="space-y-1.5">
                                <Label>
                                    Barcode{" "}
                                    <span className="text-xs font-normal text-muted-foreground">
                                        (Opsional)
                                    </span>
                                </Label>
                                <Input
                                    type="text"
                                    placeholder="Masukkan nomor barcode..."
                                    value={data.barcode}
                                    onChange={(e) =>
                                        setData("barcode", e.target.value)
                                    }
                                />
                                {errors.barcode && (
                                    <p className="text-xs text-destructive">
                                        {errors.barcode}
                                    </p>
                                )}
                            </div>
                        </div>

                        {/* Field Name */}
                        <div className="space-y-1.5">
                            <Label>Nama Produk</Label>
                            <Input
                                type="text"
                                placeholder="Masukkan nama produk..."
                                value={data.name}
                                onChange={(e) => setData("name", e.target.value)}
                            />
                            {errors.name && (
                                <p className="text-xs text-destructive">
                                    {errors.name}
                                </p>
                            )}
                        </div>

                        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                            {/* Field Category */}
                            <div className="space-y-1.5">
                                <Label>Kategori</Label>
                                <Select
                                    value={data.category_id}
                                    onValueChange={(value) =>
                                        setData("category_id", value)
                                    }
                                >
                                    <SelectTrigger className="w-full">
                                        <SelectValue placeholder="Pilih Kategori" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        {categories.map((category) => (
                                            <SelectItem
                                                key={category.id}
                                                value={category.id.toString()}
                                            >
                                                {category.name}
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                                {errors.category_id && (
                                    <p className="text-xs text-destructive">
                                        {errors.category_id}
                                    </p>
                                )}
                            </div>

                            {/* Field Unit */}
                            <div className="space-y-1.5">
                                <Label>Satuan</Label>
                                <Select
                                    value={data.unit_id}
                                    onValueChange={(value) =>
                                        setData("unit_id", value)
                                    }
                                >
                                    <SelectTrigger className="w-full">
                                        <SelectValue placeholder="Pilih Satuan" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        {units.map((unit) => (
                                            <SelectItem
                                                key={unit.id}
                                                value={unit.id.toString()}
                                            >
                                                {unit.name} ({unit.symbol})
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                                {errors.unit_id && (
                                    <p className="text-xs text-destructive">
                                        {errors.unit_id}
                                    </p>
                                )}
                            </div>
                        </div>

                        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                            {/* Field Purchase Price */}
                            <div className="space-y-1.5">
                                <Label>Harga Beli</Label>
                                <Input
                                    type="number"
                                    step="0.01"
                                    min="0"
                                    placeholder="0"
                                    value={data.purchase_price}
                                    onChange={(e) =>
                                        setData("purchase_price", e.target.value)
                                    }
                                />
                                {errors.purchase_price && (
                                    <p className="text-xs text-destructive">
                                        {errors.purchase_price}
                                    </p>
                                )}
                            </div>

                            {/* Field Selling Price */}
                            <div className="space-y-1.5">
                                <Label>Harga Jual</Label>
                                <Input
                                    type="number"
                                    step="0.01"
                                    min="0"
                                    placeholder="0"
                                    value={data.selling_price}
                                    onChange={(e) =>
                                        setData("selling_price", e.target.value)
                                    }
                                />
                                {errors.selling_price && (
                                    <p className="text-xs text-destructive">
                                        {errors.selling_price}
                                    </p>
                                )}
                            </div>
                        </div>

                        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                            {/* Field Stock Qty */}
                            <div className="space-y-1.5">
                                <Label>Jumlah Stok</Label>
                                <Input
                                    type="number"
                                    min="0"
                                    placeholder="0"
                                    value={data.stock_qty}
                                    onChange={(e) =>
                                        setData("stock_qty", e.target.value)
                                    }
                                />
                                {errors.stock_qty && (
                                    <p className="text-xs text-destructive">
                                        {errors.stock_qty}
                                    </p>
                                )}
                            </div>

                            {/* Field Min Stock Alert */}
                            <div className="space-y-1.5">
                                <Label>Batas Peringatan Stok Minimum</Label>
                                <Input
                                    type="number"
                                    min="0"
                                    placeholder="0"
                                    value={data.min_stock_alert}
                                    onChange={(e) =>
                                        setData(
                                            "min_stock_alert",
                                            e.target.value,
                                        )
                                    }
                                />
                                {errors.min_stock_alert && (
                                    <p className="text-xs text-destructive">
                                        {errors.min_stock_alert}
                                    </p>
                                )}
                            </div>
                        </div>

                        {/* Action Buttons */}
                        <div className="flex items-center gap-2 pt-2">
                            <Button type="submit" disabled={processing}>
                                <Save className="mr-2 h-4 w-4" />
                                {processing ? "Memperbarui..." : "Simpan"}
                            </Button>
                        </div>
                    </form>
                </div>
            </div>
        </>
    );
}

ProductsEdit.layout = {
    breadcrumbs: [
        {
            title: "Product Management",
            href: "/products",
        },
        {
            title: "Edit",
            href: "#",
        },
    ],
};