import { usePage } from "@inertiajs/react";
import { useEffect, useState } from "react";
import {
    AlertCircle,
    AlertTriangle,
    CheckCircle2,
    Info,
    X,
} from "lucide-react";

type FlashProps = {
    success?: string | null;
    error?: string | null;
    warning?: string | null;
    info?: string | null;
};

type ActiveAlert = {
    type: "success" | "error" | "warning" | "info";
    message: string;
};

export function FlashMessage() {
    const { flash } = usePage<{ flash?: FlashProps }>().props;
    const [alert, setAlert] = useState<ActiveAlert | null>(null);

    useEffect(() => {
        if (flash?.success) {
            setAlert({ type: "success", message: flash.success });
        } else if (flash?.error) {
            setAlert({ type: "error", message: flash.error });
        } else if (flash?.warning) {
            setAlert({ type: "warning", message: flash.warning });
        } else if (flash?.info) {
            setAlert({ type: "info", message: flash.info });
        }
    }, [flash]);

    useEffect(() => {
        if (!alert) return;

        const timer = setTimeout(() => {
            setAlert(null);
        }, 4000);

        return () => clearTimeout(timer);
    }, [alert]);

    if (!alert) return null;

    const styles: Record<
        ActiveAlert["type"],
        { container: string; icon: React.ReactNode; title: string }
    > = {
        success: {
            container:
                "border-emerald-500/50 bg-emerald-50 text-emerald-900 dark:bg-emerald-950/90 dark:text-emerald-100",
            icon: <CheckCircle2 className="h-5 w-5 text-emerald-600 dark:text-emerald-400 shrink-0" />,
            title: "Berhasil",
        },
        error: {
            container:
                "border-destructive/50 bg-red-50 text-red-900 dark:bg-red-950/90 dark:text-red-100",
            icon: <AlertCircle className="h-5 w-5 text-destructive shrink-0" />,
            title: "Gagal",
        },
        warning: {
            container:
                "border-amber-500/50 bg-amber-50 text-amber-900 dark:bg-amber-950/90 dark:text-amber-100",
            icon: <AlertTriangle className="h-5 w-5 text-amber-600 dark:text-amber-400 shrink-0" />,
            title: "Peringatan",
        },
        info: {
            container:
                "border-blue-500/50 bg-blue-50 text-blue-900 dark:bg-blue-950/90 dark:text-blue-100",
            icon: <Info className="h-5 w-5 text-blue-600 dark:text-blue-400 shrink-0" />,
            title: "Informasi",
        },
    };

    const current = styles[alert.type];

    return (
        <div className="fixed top-4 right-4 z-50 w-full max-w-sm animate-in fade-in slide-in-from-top-2 duration-200">
            <div
                role="alert"
                className={`flex items-start gap-3 rounded-lg border p-4 shadow-lg backdrop-blur-sm ${current.container}`}
            >
                {current.icon}
                <div className="flex-1 text-sm">
                    <p className="font-semibold">{current.title}</p>
                    <p className="mt-0.5 opacity-90">{alert.message}</p>
                </div>
                <button
                    type="button"
                    onClick={() => setAlert(null)}
                    aria-label="Tutup notifikasi"
                    className="rounded-md p-1 opacity-70 transition-opacity hover:opacity-100"
                >
                    <X className="h-4 w-4" />
                </button>
            </div>
        </div>
    );
}