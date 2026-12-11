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

type User = {
    id: number;
    name: string;
    email: string;
    role: string;
    e_url: string;
    d_url: string;
};

interface Props {
    filters: {
        search: string;
    };
    users: {
        data: User[];
    };
    c_url: string;
}

export default function UsersIndex({ filters, users, c_url }: Props) {
    // Mengambil role dari shared props Inertia (mendukung auth.role atau auth.user.role)
    const { auth } = usePage<{ auth: { role?: string; user?: { role: string } } }>().props;
    const currentUserRole = auth?.role ?? auth?.user?.role;

    const canCreate = currentUserRole === "administrator";
    const canEditOrDelete = ["administrator", "manager"].includes(currentUserRole ?? "");

    const [search, setSearch] = useState(filters.search ?? "");
    const handleDelete = (userId: number) => {
        router.delete(`/users/${userId}`);
    };

    return (
        <>
            <Head title="Users" />

            <div className="flex h-full flex-1 flex-col gap-4 overflow-x-auto rounded-xl p-4">
                <div className="relative min-h-[100vh] flex-1 overflow-hidden rounded-xl border border-sidebar-border/70 md:min-h-min dark:border-sidebar-border">
                    <div className="flex items-center gap-3 w-full">
                        {/* Input Searchbar */}
                        <div className="relative flex-1">
                            <Input
                                placeholder="Cari user..."
                                value={search}
                                onChange={(e) => {
                                    const value = e.target.value;
                                    setSearch(value);
                                    router.get(
                                        "/users",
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

                        {/* Button Tambah User: Hanya administrator */}
                        {canCreate && (
                            <Link
                                href={"/users/create"}
                                className="inline-flex items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground shadow transition-colors hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring shrink-0"
                            >
                                <Plus className="mr-2 h-4 w-4" />
                                Tambah User
                            </Link>
                        )}
                    </div>
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>ID</TableHead>
                                <TableHead>Nama</TableHead>
                                <TableHead>Email</TableHead>
                                <TableHead>Role</TableHead>
                                {canEditOrDelete && <TableHead>Action</TableHead>}
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {users.data.map((user) => (
                                <TableRow key={user.id}>
                                    <TableCell>{user.id}</TableCell>
                                    <TableCell>{user.name}</TableCell>
                                    <TableCell>{user.email}</TableCell>
                                    <TableCell>
                                        <Badge
                                            className="uppercase"
                                            variant="secondary"
                                        >
                                            {user.role}
                                        </Badge>
                                    </TableCell>
                                    {/* Kolom Action: Hanya administrator dan manager */}
                                    {canEditOrDelete && (
                                        <TableCell>
                                            <Link
                                                href={`/users/${user.id}/edit`}
                                                className="bg-amber-400 px-4.5 py-2 rounded text-white hover:bg-amber-600 mr-2"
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
                                                            Apakah Anda yakin ingin
                                                            menghapus user ini?
                                                        </AlertDialogDescription>
                                                    </AlertDialogHeader>

                                                    <AlertDialogFooter>
                                                        <AlertDialogCancel>
                                                            Batal
                                                        </AlertDialogCancel>
                                                        <AlertDialogAction
                                                            onClick={() =>
                                                                handleDelete(
                                                                    user.id,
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
                            ))}
                        </TableBody>
                    </Table>
                </div>
            </div>
        </>
    );
}

UsersIndex.layout = {
    breadcrumbs: [
        {
            title: "User Management",
            href: "users",
        },
    ],
};