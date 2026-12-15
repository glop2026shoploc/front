"use client";

import { useState } from "react";
import { QrCode } from "lucide-react";
import { Button } from "@/shared/ui/button";

export function ShowQrCodeButton({ qrCode }: { qrCode: string | null }) {
    const [visible, setVisible] = useState(false);

    if (!qrCode) {
        return <p className="text-sm text-muted-foreground">Le QR code est indisponible pour le moment.</p>;
    }

    return (
        <div className="flex flex-col items-center gap-4">
            <Button
                type="button"
                variant={visible ? "outline" : "default"}
                className="w-full sm:w-auto"
                onClick={() => setVisible((v) => !v)}
                aria-expanded={visible}
            >
                <QrCode aria-hidden />
                {visible ? "Masquer le QR code" : "Afficher le QR code"}
            </Button>
            {visible && (
                <div className="rounded-xl border bg-white p-3 shadow-sm">
                    <img
                        src={qrCode}
                        alt="QR code de retrait de la commande"
                        width={200}
                        height={200}
                        className="size-48 sm:size-52"
                    />
                </div>
            )}
        </div>
    );
}
