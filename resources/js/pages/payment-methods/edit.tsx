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

type PaymentMethod = {
    id: number;
    name: string;
    type: string;
    is_active: boolean;
};

interface Props {
    paymentMethod: PaymentMethod;
}

export default function PaymentMethodsEdit({ paymentMethod }: Props) {
    const { data, setData, put, processing, errors } = useForm({
        name: paymentMethod.name || "",
        type: paymentMethod.type || "",
        is_active: Boolean(paymentMethod.is_active),
    });

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        put(`/payment-methods/${paymentMethod.id}`);
    };

    return (
        <>
            <Head title="Edit - Payment Method Management" />
            <div className="flex h-full flex-1 flex-col gap-4 overflow-x-auto rounded-xl p-4">
                <div className="relative min-h-[100vh] flex-1 overflow-hidden rounded-xl border border-sidebar-border/70 p-6 md:min-h-min dark:border-sidebar-border">
                    {/* Header Layout */}
                    <div className="mb-6 flex items-center justify-between border-b border-sidebar-border/70 pb-4 dark:border-sidebar-border">
                        <div>
                            <h2 className="text-lg font-semibold">
                                Edit Metode Pembayaran
                            </h2>
                            <p className="text-sm text-muted-foreground">
                                Perbarui informasi data metode pembayaran di
                                bawah ini.
                            </p>
                        </div>
                        <Link
                            href={"/payment-methods"}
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
                            <Label>Nama Metode Pembayaran</Label>
                            <Input
                                type="text"
                                placeholder="Contoh: Tunai, QRIS, Transfer BCA..."
                                value={data.name}
                                onChange={(e) => setData("name", e.target.value)}
                            />
                            {errors.name && (
                                <p className="text-xs text-destructive">
                                    {errors.name}
                                </p>
                            )}
                        </div>

                        {/* Field Type */}
                        <div className="space-y-1.5">
                            <Label>Tipe Metode Pembayaran</Label>
                            <Select
                                value={data.type}
                                onValueChange={(value) => setData("type", value)}
                            >
                                <SelectTrigger className="w-full">
                                    <SelectValue placeholder="Pilih Tipe" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="cash">Cash</SelectItem>
                                    <SelectItem value="bank_transfer">
                                        Bank Transfer
                                    </SelectItem>
                                    <SelectItem value="qris">QRIS</SelectItem>
                                    <SelectItem value="e_wallet">
                                        E-Wallet
                                    </SelectItem>
                                    <SelectItem value="card">
                                        Debit / Credit Card
                                    </SelectItem>
                                </SelectContent>
                            </Select>
                            {errors.type && (
                                <p className="text-xs text-destructive">
                                    {errors.type}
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

PaymentMethodsEdit.layout = {
    breadcrumbs: [
        {
            title: "Payment Method Management",
            href: "/payment-methods",
        },
        {
            title: "Edit",
            href: "#",
        },
    ],
};