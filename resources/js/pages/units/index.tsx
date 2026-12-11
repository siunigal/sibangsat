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

type Unit = {
    id: number;
    name: string;
    symbol: string;
    e_url: string;
    d_url: string;
};

interface Props {
    filters: {
        search: string | null;
    };
    units: {
        data: Unit[];
    };
    c_url: string;
}

export default function UnitsIndex({ filters, units, c_url }: Props) {
    const { auth } = usePage<{
        auth: { role?: string; user?: { role: string } };
    }>().props;
    const currentUserRole = auth?.role ?? auth?.user?.role;

    const canCreate = currentUserRole === "administrator";
    const canEditOrDelete = ["administrator", "manager"].includes(
        currentUserRole ?? "",
    );

    const [search, setSearch] = useState(filters.search ?? "");

    const handleDelete = (unitId: number) => {
        router.delete(`/units/${unitId}`);
    };

    return (
        <>
            <Head title="Units" />

            <div className="flex h-full flex-1 flex-col gap-4 overflow-x-auto rounded-xl p-4">
                <div className="relative min-h-[100vh] flex-1 overflow-hidden rounded-xl border border-sidebar-border/70 p-4 md:min-h-min dark:border-sidebar-border">
                    <div className="mb-4 flex w-full items-center gap-3">
                        {/* Input Searchbar */}
                        <div className="relative flex-1">
                            <Input
                                placeholder="Cari satuan atau simbol..."
                                value={search}
                                onChange={(e) => {
                                    const value = e.target.value;
                                    setSearch(value);
                                    router.get(
                                        "/units",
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

                        {/* Button Tambah Satuan: Hanya administrator */}
                        {canCreate && (
                            <Link
                                href={c_url ?? "/units/create"}
                                className="inline-flex shrink-0 items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground shadow transition-colors hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
                            >
                                <Plus className="mr-2 h-4 w-4" />
                                Tambah Satuan
                            </Link>
                        )}
                    </div>

                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>ID</TableHead>
                                <TableHead>Nama Satuan</TableHead>
                                <TableHead>Simbol</TableHead>
                                {canEditOrDelete && <TableHead>Action</TableHead>}
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {units.data.length === 0 ? (
                                <TableRow>
                                    <TableCell
                                        colSpan={canEditOrDelete ? 4 : 3}
                                        className="h-24 text-center text-muted-foreground"
                                    >
                                        Tidak ada data satuan.
                                    </TableCell>
                                </TableRow>
                            ) : (
                                units.data.map((unit) => (
                                    <TableRow key={unit.id}>
                                        <TableCell>{unit.id}</TableCell>
                                        <TableCell className="font-medium">
                                            {unit.name}
                                        </TableCell>
                                        <TableCell>
                                            <Badge variant="secondary">
                                                {unit.symbol}
                                            </Badge>
                                        </TableCell>
                                        {canEditOrDelete && (
                                            <TableCell>
                                                <Link
                                                    href={`/units/${unit.id}/edit`}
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
                                                                satuan{" "}
                                                                <strong>
                                                                    {unit.name} (
                                                                    {unit.symbol})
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
                                                                        unit.id,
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

UnitsIndex.layout = {
    breadcrumbs: [
        {
            title: "Unit Management",
            href: "/units",
        },
    ],
};