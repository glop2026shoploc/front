export interface ActionFailure {
    success: false;
    message: string;
}

export type ActionResult = { success: true } | ActionFailure;

export function failure(message: string): ActionFailure {
    return { success: false, message };
}

export function failureFromError(error: unknown, fallback = "Une erreur est survenue."): ActionFailure {
    return failure(error instanceof Error ? error.message : fallback);
}