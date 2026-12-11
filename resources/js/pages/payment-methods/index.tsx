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

type PaymentMethod = {
    id: number;
    name: string;
    type: string;
    is_active: boolean;
    e_url: string;
    d_url: string;
    t_url: string;
};

interface Props {
    filters: {
        search: string | null;
    };
    paymentMethods: {
        data: PaymentMethod[];
    };
    c_url: string;
}

export default function PaymentMethodsIndex({
    filters,
    paymentMethods,
    c_url,
}: Props) {
    const { auth } = usePage<{
        auth: { role?: string; user?: { role: string } };
    }>().props;
    const currentUserRole = auth?.role ?? auth?.user?.role;

    const canCreate = currentUserRole === "administrator";
    const canEditOrDelete = ["administrator", "manager"].includes(
        currentUserRole ?? "",
    );

    const [search, setSearch] = useState(filters.search ?? "");

    const handleToggleActive = (paymentMethodId: number) => {
        router.patch(
            `/payment-methods/${paymentMethodId}/toggle-active`,
            {},
            {
                preserveScroll: true,
            },
        );
    };

    const handleDelete = (paymentMethodId: number) => {
        router.delete(`/payment-methods/${paymentMethodId}`);
    };

    return (
        <>
            <Head title="Payment Methods" />

            <div className="flex h-full flex-1 flex-col gap-4 overflow-x-auto rounded-xl p-4">
                <div className="relative min-h-[100vh] flex-1 overflow-hidden rounded-xl border border-sidebar-border/70 p-4 md:min-h-min dark:border-sidebar-border">
                    <div className="mb-4 flex w-full items-center gap-3">
                        {/* Input Searchbar */}
                        <div className="relative flex-1">
                            <Input
                                placeholder="Cari metode pembayaran atau tipe..."
                                value={search}
                                onChange={(e) => {
                                    const value = e.target.value;
                                    setSearch(value);
                                    router.get(
                                        "/payment-methods",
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

                        {/* Button Tambah Metode Pembayaran: Hanya administrator */}
                        {canCreate && (
                            <Link
                                href={c_url ?? "/payment-methods/create"}
                                className="inline-flex shrink-0 items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground shadow transition-colors hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
                            >
                                <Plus className="mr-2 h-4 w-4" />
                                Tambah Metode
                            </Link>
                        )}
                    </div>

                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>ID</TableHead>
                                <TableHead>Nama Metode</TableHead>
                                <TableHead>Tipe</TableHead>
                                <TableHead>Status</TableHead>
                                {canEditOrDelete && <TableHead>Action</TableHead>}
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {paymentMethods.data.length === 0 ? (
                                <TableRow>
                                    <TableCell
                                        colSpan={canEditOrDelete ? 5 : 4}
                                        className="h-24 text-center text-muted-foreground"
                                    >
                                        Tidak ada data metode pembayaran.
                                    </TableCell>
                                </TableRow>
                            ) : (
                                paymentMethods.data.map((method) => (
                                    <TableRow key={method.id}>
                                        <TableCell>{method.id}</TableCell>
                                        <TableCell className="font-medium">
                                            {method.name}
                                        </TableCell>
                                        <TableCell>
                                            <Badge
                                                className="uppercase"
                                                variant="outline"
                                            >
                                                {method.type}
                                            </Badge>
                                        </TableCell>
                                        <TableCell>
                                            <Badge
                                                variant={
                                                    method.is_active
                                                        ? "default"
                                                        : "secondary"
                                                }
                                            >
                                                {method.is_active
                                                    ? "Aktif"
                                                    : "Nonaktif"}
                                            </Badge>
                                        </TableCell>
                                        {canEditOrDelete && (
                                            <TableCell>
                                                <Button
                                                    type="button"
                                                    variant="outline"
                                                    size="sm"
                                                    className="mr-2"
                                                    onClick={() =>
                                                        handleToggleActive(
                                                            method.id,
                                                        )
                                                    }
                                                >
                                                    {method.is_active
                                                        ? "Nonaktifkan"
                                                        : "Aktifkan"}
                                                </Button>
                                                <Link
                                                    href={`/payment-methods/${method.id}/edit`}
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
                                                                metode pembayaran{" "}
                                                                <strong>
                                                                    {method.name}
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
                                                                        method.id,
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

PaymentMethodsIndex.layout = {
    breadcrumbs: [
        {
            title: "Payment Method Management",
            href: "/payment-methods",
        },
    ],
};