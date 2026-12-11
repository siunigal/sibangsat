import { Head, Link, useForm } from "@inertiajs/react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { ArrowLeft, Save } from "lucide-react";
import { Label } from "@/components/ui/label";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";

type User = {
    id: number;
    name: string;
    email: string;
    role: string;
};

interface Props {
    user: User;
}

export default function UsersEdit({ user }: Props) {
    const { data, setData, put, processing, errors } = useForm({
        name: user.name || "",
        email: user.email || "",
        password: "", // Dikosongkan, diisi hanya jika ingin diubah
        role: user.role || "customer",
    });

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        put(`/users/${user.id}`);
    };

    return (
        <>
            <Head title="Edit - User Management" />
            <div className="flex h-full flex-1 flex-col gap-4 overflow-x-auto rounded-xl p-4">
                <div className="relative min-h-[100vh] flex-1 overflow-hidden rounded-xl border border-sidebar-border/70 p-6 md:min-h-min dark:border-sidebar-border">
                    {/* Header Layout */}
                    <div className="mb-6 flex items-center justify-between border-b pb-4 border-sidebar-border/70 dark:border-sidebar-border">
                        <div>
                            <h2 className="text-lg font-semibold">Edit User</h2>
                            <p className="text-sm text-muted-foreground">
                                Perbarui informasi data user di bawah ini.
                            </p>
                        </div>
                        <Link
                            href={"/users"}
                            className="inline-flex items-center justify-center rounded-md border border-input bg-background px-4 py-2 text-sm font-medium shadow-sm transition-colors hover:bg-accent hover:text-accent-foreground shrink-0"
                        >
                            <ArrowLeft className="mr-2 h-4 w-4" />
                            Kembali
                        </Link>
                    </div>

                    {/* Form Edit */}
                    <form onSubmit={handleSubmit} className="space-y-4">
                        {/* Field Name */}
                        <div className="space-y-1.5">
                            <label className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70">
                                Nama Lengkap
                            </label>
                            <Input
                                type="text"
                                placeholder="Masukkan nama..."
                                value={data.name}
                                onChange={(e) =>
                                    setData("name", e.target.value)
                                }
                            />
                            {errors.name && (
                                <p className="text-xs text-destructive">
                                    {errors.name}
                                </p>
                            )}
                        </div>

                        {/* Field Email */}
                        <div className="space-y-1.5">
                            <label className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70">
                                Email
                            </label>
                            <Input
                                type="email"
                                placeholder="nama@domain.com"
                                value={data.email}
                                onChange={(e) =>
                                    setData("email", e.target.value)
                                }
                            />
                            {errors.email && (
                                <p className="text-xs text-destructive">
                                    {errors.email}
                                </p>
                            )}
                        </div>

                        {/* Field Password */}
                        <div className="space-y-1.5">
                            <label className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70">
                                Password{" "}
                                <span className="text-xs text-muted-foreground font-normal">
                                    (Kosongkan jika tidak ingin mengubah
                                    password)
                                </span>
                            </label>
                            <Input
                                type="password"
                                placeholder="••••••••"
                                value={data.password}
                                onChange={(e) =>
                                    setData("password", e.target.value)
                                }
                            />
                            {errors.password && (
                                <p className="text-xs text-destructive">
                                    {errors.password}
                                </p>
                            )}
                        </div>

                        {/* Field Role */}
                        <div className="space-y-1.5">
                            <Label>Role</Label>
                            <Select
                                value={data.role}
                                onValueChange={(value) =>
                                    setData("role", value)
                                }
                            >
                                <SelectTrigger className="w-full">
                                    <SelectValue placeholder="Pilih Role" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="administrator">
                                        Administrator
                                    </SelectItem>
                                    <SelectItem value="manager">
                                        Manager
                                    </SelectItem>
                                    <SelectItem value="customer">
                                        Customer
                                    </SelectItem>
                                    <SelectItem value="cashier">
                                        Cashier
                                    </SelectItem>
                                    <SelectItem value="finance">
                                        Finance
                                    </SelectItem>
                                    <SelectItem value="leader">
                                        Leader
                                    </SelectItem>
                                </SelectContent>
                            </Select>
                            {errors.role && (
                                <p className="text-xs text-destructive">
                                    {errors.role}
                                </p>
                            )}
                        </div>

                        {/* Action Buttons */}
                        <div className="pt-2 flex items-center gap-2">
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

UsersEdit.layout = {
    breadcrumbs: [
        {
            title: "User Management",
            href: "/users",
        },
        {
            title: "Edit",
            href: "#",
        },
    ],
};
