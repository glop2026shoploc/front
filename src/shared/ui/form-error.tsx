import type { ActionResult } from "@/shared/lib/action-result";
import { Alert, AlertDescription } from "@/shared/ui/alert";

export function FormError({ result }: { result: ActionResult | null }) {
    if (!result || result.success) {
        return null;
    }

    return (
        <Alert variant="destructive">
            <AlertDescription>{result.message}</AlertDescription>
        </Alert>
    );
}