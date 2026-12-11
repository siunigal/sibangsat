import { Head, Link, useForm } from "@inertiajs/react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { ArrowLeft, Save } from "lucide-react";

type Unit = {
    id: number;
    name: string;
    symbol: string;
};

interface Props {
    unit: Unit;
}

export default function UnitsEdit({ unit }: Props) {
    const { data, setData, put, processing, errors } = useForm({
        name: unit.name || "",
        symbol: unit.symbol || "",
    });

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        put(`/units/${unit.id}`);
    };

    return (
        <>
            <Head title="Edit - Unit Management" />
            <div className="flex h-full flex-1 flex-col gap-4 overflow-x-auto rounded-xl p-4">
                <div className="relative min-h-[100vh] flex-1 overflow-hidden rounded-xl border border-sidebar-border/70 p-6 md:min-h-min dark:border-sidebar-border">
                    {/* Header Layout */}
                    <div className="mb-6 flex items-center justify-between border-b border-sidebar-border/70 pb-4 dark:border-sidebar-border">
                        <div>
                            <h2 className="text-lg font-semibold">
                                Edit Satuan
                            </h2>
                            <p className="text-sm text-muted-foreground">
                                Perbarui informasi data satuan di bawah ini.
                            </p>
                        </div>
                        <Link
                            href={"/units"}
                            className="inline-flex shrink-0 items-center justify-center rounded-md border border-input bg-background px-4 py-2 text-sm font-medium shadow-sm transition-colors hover:bg-accent hover:text-accent-foreground"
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
                                Nama Satuan
                            </label>
                            <Input
                                type="text"
                                placeholder="Contoh: Kilogram, Pieces..."
                                value={data.name}
                                onChange={(e) => setData("name", e.target.value)}
                            />
                            {errors.name && (
                                <p className="text-xs text-destructive">
                                    {errors.name}
                                </p>
                            )}
                        </div>

                        {/* Field Symbol */}
                        <div className="space-y-1.5">
                            <label className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70">
                                Simbol
                            </label>
                            <Input
                                type="text"
                                placeholder="Contoh: kg, pcs..."
                                value={data.symbol}
                                onChange={(e) =>
                                    setData("symbol", e.target.value)
                                }
                            />
                            {errors.symbol && (
                                <p className="text-xs text-destructive">
                                    {errors.symbol}
                                </p>
                            )}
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

UnitsEdit.layout = {
    breadcrumbs: [
        {
            title: "Unit Management",
            href: "/units",
        },
        {
            title: "Edit",
            href: "#",
        },
    ],
};