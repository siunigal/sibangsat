import { Head, Link, useForm } from "@inertiajs/react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { ArrowLeft, Save } from "lucide-react";

export default function UsersCreate() {
    const { data, setData, post, processing, errors } = useForm({
        name: "",
        email: "",
        password: "",
        role: "",
    });

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        post("/users");
    };

    return (
        <>
            <Head title="Create - User Management" />
            <div className="flex h-full flex-1 flex-col gap-4 overflow-x-auto rounded-xl p-4">
                <div className="relative min-h-[100vh] flex-1 overflow-hidden rounded-xl border border-sidebar-border/70 p-6 md:min-h-min dark:border-sidebar-border">
                    {/* Header Layout */}
                    <div className="mb-6 flex items-center justify-between border-b pb-4 border-sidebar-border/70 dark:border-sidebar-border">
                        <div>
                            <h2 className="text-lg font-semibold">Tambah User Baru</h2>
                            <p className="text-sm text-muted-foreground">
                                Isikan informasi data user baru di bawah ini.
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

                    {/* Form Pengganti Table */}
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
                                onChange={(e) => setData("name", e.target.value)}
                            />
                            {errors.name && (
                                <p className="text-xs text-destructive">{errors.name}</p>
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
                                onChange={(e) => setData("email", e.target.value)}
                            />
                            {errors.email && (
                                <p className="text-xs text-destructive">{errors.email}</p>
                            )}
                        </div>

                        {/* Field Password */}
                        <div className="space-y-1.5">
                            <label className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70">
                                Password
                            </label>
                            <Input
                                type="password"
                                placeholder="••••••••"
                                value={data.password}
                                onChange={(e) => setData("password", e.target.value)}
                            />
                            {errors.password && (
                                <p className="text-xs text-destructive">{errors.password}</p>
                            )}
                        </div>

                        {/* Field Role */}
                        <div className="space-y-1.5">
                            <label className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70">
                                Role
                            </label>
                            <select
                                value={data.role}
                                onChange={(e) => setData("role", e.target.value)}
                                className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-base shadow-sm transition-colors file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50 md:text-sm dark:bg-background"
                            >
                                <option value="">Pilih Role</option>
                                <option value="administrator">Administrator</option>
                                <option value="manager">Manager</option>
                                <option value="customer">Customer</option>
                                <option value="cashier">Cashier</option>
                                <option value="finance">Finance</option>
                                <option value="leader">Leader</option>
                            </select>
                            {errors.role && (
                                <p className="text-xs text-destructive">{errors.role}</p>
                            )}
                        </div>

                        {/* Action Buttons */}
                        <div className="pt-2 flex items-center gap-2">
                            <Button type="submit" disabled={processing}>
                                <Save className="mr-2 h-4 w-4" />
                                {processing ? "Menyimpan..." : "Simpan"}
                            </Button>
                        </div>
                    </form>
                </div>
            </div>
        </>
    );
}

UsersCreate.layout = {
    breadcrumbs: [
        {
            title: "User Management",
            href: "/users",
        },
        {
            title: "Create",
            href: "/users/create",
        },
    ],
};