import { Head, Link, router, usePage } from "@inertiajs/react";
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table";
import { Input } from "@/components/ui/input";
import { useState } from "react";
import { Plus } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
    AlertDialog,
    AlertDialogAction,
    AlertDialogCancel,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogHeader,
    AlertDialogTitle,
    AlertDialogTrigger,
} from "@/components/ui/alert-dialog";

type Product = {
    id: number;
    sku: string;
    barcode: string | null;
    name: string;
    purchase_price: number;
    selling_price: number;
    stock_qty: number;
    min_stock_alert: number;
    is_low_stock: boolean;
    category_name: string;
    unit_symbol: string;
    e_url: string;
    d_url: string;
};

interface Props {
    filters: {
        search: string | null;
    };
    products: {
        data: Product[];
    };
    c_url: string;
}

const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat("id-ID", {
        style: "currency",
        currency: "IDR",
        minimumFractionDigits: 0,
    }).format(amount);
};

export default function ProductsIndex({ filters, products, c_url }: Props) {
    const { auth } = usePage<{
        auth: { role?: string; user?: { role: string } };
    }>().props;
    const currentUserRole = auth?.role ?? auth?.user?.role;

    const canCreate = currentUserRole === "administrator";
    const canEditOrDelete = ["administrator", "manager"].includes(
        currentUserRole ?? "",
    );

    const [search, setSearch] = useState(filters.search ?? "");

    const handleDelete = (productId: number) => {
        router.delete(`/products/${productId}`);
    };

    return (
        <>
            <Head title="Products" />

            <div className="flex h-full flex-1 flex-col gap-4 overflow-x-auto rounded-xl p-4">
                <div className="relative min-h-[100vh] flex-1 overflow-hidden rounded-xl border border-sidebar-border/70 p-4 md:min-h-min dark:border-sidebar-border">
                    <div className="mb-4 flex w-full items-center gap-3">
                        {/* Input Searchbar */}
                        <div className="relative flex-1">
                            <Input
                                placeholder="Cari nama produk, SKU, atau barcode..."
                                value={search}
                                onChange={(e) => {
                                    const value = e.target.value;
                                    setSearch(value);
                                    router.get(
                                        "/products",
                                        {
                                            search: value,
                                        },
                                        {
                                            preserveState: true,
                                            replace: true,
                                        },
                                    );
                                }}
                            />
                        </div>

                        {/* Button Tambah Produk: Hanya administrator */}
                        {canCreate && (
                            <Link
                                href={c_url ?? "/products/create"}
                                className="inline-flex shrink-0 items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground shadow transition-colors hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
                            >
                                <Plus className="mr-2 h-4 w-4" />
                                Tambah Produk
                            </Link>
                        )}
                    </div>

                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>SKU</TableHead>
                                <TableHead>Nama Produk</TableHead>
                                <TableHead>Kategori</TableHead>
                                <TableHead>Harga Beli</TableHead>
                                <TableHead>Harga Jual</TableHead>
                                <TableHead>Stok</TableHead>
                                {canEditOrDelete && <TableHead>Action</TableHead>}
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {products.data.length === 0 ? (
                                <TableRow>
                                    <TableCell
                                        colSpan={canEditOrDelete ? 7 : 6}
                                        className="h-24 text-center text-muted-foreground"
                                    >
                                        Tidak ada data produk.
                                    </TableCell>
                                </TableRow>
                            ) : (
                                products.data.map((product) => (
                                    <TableRow key={product.id}>
                                        <TableCell className="font-mono text-xs">
                                            <div>{product.sku}</div>
                                            {product.barcode && (
                                                <div className="text-muted-foreground">
                                                    {product.barcode}
                                                </div>
                                            )}
                                        </TableCell>
                                        <TableCell className="font-medium">
                                            {product.name}
                                        </TableCell>
                                        <TableCell>
                                            <Badge variant="outline">
                                                {product.category_name}
                                            </Badge>
                                        </TableCell>
                                        <TableCell>
                                            {formatCurrency(
                                                product.purchase_price,
                                            )}
                                        </TableCell>
                                        <TableCell className="font-medium">
                                            {formatCurrency(
                                                product.selling_price,
                                            )}
                                        </TableCell>
                                        <TableCell>
                                            <div className="flex items-center gap-2">
                                                <span>
                                                    {product.stock_qty}{" "}
                                                    {product.unit_symbol}
                                                </span>
                                                {product.is_low_stock && (
                                                    <Badge variant="destructive">
                                                        Low Stock
                                                    </Badge>
                                                )}
                                            </div>
                                        </TableCell>
                                        {canEditOrDelete && (
                                            <TableCell className="whitespace-nowrap">
                                                <Link
                                                    href={`/products/${product.id}/edit`}
                                                    className="mr-2 inline-flex items-center rounded bg-amber-400 px-4 py-2 text-sm font-medium text-white hover:bg-amber-600"
                                                >
                                                    Edit
                                                </Link>
                                                <AlertDialog>
                                                    <AlertDialogTrigger asChild>
                                                        <Button variant="destructive">
                                                            Hapus
                                                        </Button>
                                                    </AlertDialogTrigger>
                                                    <AlertDialogContent>
                                                        <AlertDialogHeader>
                                                            <AlertDialogTitle>
                                                                Konfirmasi Hapus
                                                            </AlertDialogTitle>
                                                            <AlertDialogDescription>
                                                                Apakah Anda yakin
                                                                ingin menghapus
                                                                produk{" "}
                                                                <strong>
                                                                    {product.name} (
                                                                    {product.sku})
                                                                </strong>
                                                                ?
                                                            </AlertDialogDescription>
                                                        </AlertDialogHeader>

                                                        <AlertDialogFooter>
                                                            <AlertDialogCancel>
                                                                Batal
                                                            </AlertDialogCancel>
                                                            <AlertDialogAction
                                                                onClick={() =>
                                                                    handleDelete(
                                                                        product.id,
                                                                    )
                                                                }
                                                            >
                                                                Hapus
                                                            </AlertDialogAction>
                                                        </AlertDialogFooter>
                                                    </AlertDialogContent>
                                                </AlertDialog>
                                            </TableCell>
                                        )}
                                    </TableRow>
                                ))
                            )}
                        </TableBody>
                    </Table>
                </div>
            </div>
        </>
    );
}

ProductsIndex.layout = {
    breadcrumbs: [
        {
            title: "Product Management",
            href: "/products",
        },
    ],
};