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

type Tax = {
    id: number;
    name: string;
    rate: number;
    is_active: boolean;
    e_url: string;
    d_url: string;
};

interface Props {
    filters: {
        search: string | null;
    };
    taxes: {
        data: Tax[];
    };
    c_url: string;
}

export default function TaxesIndex({ filters, taxes, c_url }: Props) {
    const { auth } = usePage<{
        auth: { role?: string; user?: { role: string } };
    }>().props;
    const currentUserRole = auth?.role ?? auth?.user?.role;

    const canCreate = currentUserRole === "administrator";
    const canEditOrDelete = ["administrator", "manager"].includes(
        currentUserRole ?? "",
    );

    const [search, setSearch] = useState(filters.search ?? "");

    const handleDelete = (taxId: number) => {
        router.delete(`/taxes/${taxId}`);
    };

    return (
        <>
            <Head title="Taxes" />

            <div className="flex h-full flex-1 flex-col gap-4 overflow-x-auto rounded-xl p-4">
                <div className="relative min-h-[100vh] flex-1 overflow-hidden rounded-xl border border-sidebar-border/70 p-4 md:min-h-min dark:border-sidebar-border">
                    <div className="mb-4 flex w-full items-center gap-3">
                        {/* Input Searchbar */}
                        <div className="relative flex-1">
                            <Input
                                placeholder="Cari pajak..."
                                value={search}
                                onChange={(e) => {
                                    const value = e.target.value;
                                    setSearch(value);
                                    router.get(
                                        "/taxes",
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

                        {/* Button Tambah Pajak: Hanya administrator */}
                        {canCreate && (
                            <Link
                                href={c_url ?? "/taxes/create"}
                                className="inline-flex shrink-0 items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground shadow transition-colors hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
                            >
                                <Plus className="mr-2 h-4 w-4" />
                                Tambah Pajak
                            </Link>
                        )}
                    </div>

                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>ID</TableHead>
                                <TableHead>Nama Pajak</TableHead>
                                <TableHead>Tarif (%)</TableHead>
                                <TableHead>Status</TableHead>
                                {canEditOrDelete && <TableHead>Action</TableHead>}
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {taxes.data.length === 0 ? (
                                <TableRow>
                                    <TableCell
                                        colSpan={canEditOrDelete ? 5 : 4}
                                        className="h-24 text-center text-muted-foreground"
                                    >
                                        Tidak ada data pajak.
                                    </TableCell>
                                </TableRow>
                            ) : (
                                taxes.data.map((tax) => (
                                    <TableRow key={tax.id}>
                                        <TableCell>{tax.id}</TableCell>
                                        <TableCell className="font-medium">
                                            {tax.name}
                                        </TableCell>
                                        <TableCell>{tax.rate}%</TableCell>
                                        <TableCell>
                                            <Badge
                                                variant={
                                                    tax.is_active
                                                        ? "default"
                                                        : "secondary"
                                                }
                                            >
                                                {tax.is_active
                                                    ? "Aktif"
                                                    : "Nonaktif"}
                                            </Badge>
                                        </TableCell>
                                        {canEditOrDelete && (
                                            <TableCell>
                                                <Link
                                                    href={`/taxes/${tax.id}/edit`}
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
                                                                pajak{" "}
                                                                <strong>
                                                                    {tax.name} (
                                                                    {tax.rate}%)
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
                                                                        tax.id,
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

TaxesIndex.layout = {
    breadcrumbs: [
        {
            title: "Tax Management",
            href: "/taxes",
        },
    ],
};