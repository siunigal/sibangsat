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

type Tax = {
    id: number;
    name: string;
    rate: number;
    is_active: boolean;
};

interface Props {
    tax: Tax;
}

export default function TaxesEdit({ tax }: Props) {
    const { data, setData, put, processing, errors } = useForm({
        name: tax.name || "",
        rate: tax.rate?.toString() ?? "0",
        is_active: Boolean(tax.is_active),
    });

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        put(`/taxes/${tax.id}`);
    };

    return (
        <>
            <Head title="Edit - Tax Management" />
            <div className="flex h-full flex-1 flex-col gap-4 overflow-x-auto rounded-xl p-4">
                <div className="relative min-h-[100vh] flex-1 overflow-hidden rounded-xl border border-sidebar-border/70 p-6 md:min-h-min dark:border-sidebar-border">
                    {/* Header Layout */}
                    <div className="mb-6 flex items-center justify-between border-b border-sidebar-border/70 pb-4 dark:border-sidebar-border">
                        <div>
                            <h2 className="text-lg font-semibold">Edit Pajak</h2>
                            <p className="text-sm text-muted-foreground">
                                Perbarui informasi data pajak di bawah ini.
                            </p>
                        </div>
                        <Link
                            href={"/taxes"}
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
                            <Label>Nama Pajak</Label>
                            <Input
                                type="text"
                                placeholder="Contoh: PPN, Service Charge..."
                                value={data.name}
                                onChange={(e) => setData("name", e.target.value)}
                            />
                            {errors.name && (
                                <p className="text-xs text-destructive">
                                    {errors.name}
                                </p>
                            )}
                        </div>

                        {/* Field Rate */}
                        <div className="space-y-1.5">
                            <Label>Tarif Pajak (%)</Label>
                            <Input
                                type="number"
                                step="0.01"
                                min="0"
                                max="100"
                                placeholder="Contoh: 11 atau 10.5"
                                value={data.rate}
                                onChange={(e) => setData("rate", e.target.value)}
                            />
                            {errors.rate && (
                                <p className="text-xs text-destructive">
                                    {errors.rate}
                                </p>
                            )}
                        </div>

                        {/* Field Is Active */}
                        <div className="space-y-1.5">
                            <Label>Status</Label>
                            <Select
                                value={data.is_active ? "1" : "0"}
                                onValueChange={(value) =>
                                    setData("is_active", value === "1")
                                }
                            >
                                <SelectTrigger className="w-full">
                                    <SelectValue placeholder="Pilih Status" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="1">Aktif</SelectItem>
                                    <SelectItem value="0">Nonaktif</SelectItem>
                                </SelectContent>
                            </Select>
                            {errors.is_active && (
                                <p className="text-xs text-destructive">
                                    {errors.is_active}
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

TaxesEdit.layout = {
    breadcrumbs: [
        {
            title: "Tax Management",
            href: "/taxes",
        },
        {
            title: "Edit",
            href: "#",
        },
    ],
};