"use client";

import { useState } from "react";
import { ArrowRightIcon } from "lucide-react";
import { Alert, AlertTitle } from "@/shared/ui/alert";
import { Button } from "@/shared/ui/button";
import { Field } from "@/shared/ui/field";
import { Label } from "@/shared/ui/label";
import { NewClientProfile } from "@/entities/client";
import { addClientAction } from "../model/add-client-action";
import {City} from "@/entities/city";
import { FormError } from "@/shared/ui/form-error";
import { OptionSelect } from "@/shared/ui/option-select";
import {ActionResult} from "@/shared/lib/action-result";

const initialFormState: NewClientProfile = {
    cityId: "",
};

interface AddClientFormProps  {
    cities: City[];
}

export function AddClientForm({ cities }: AddClientFormProps ) {
    const [result, setResult] = useState<ActionResult | null>(null);
    const [form, setForm] = useState<NewClientProfile>(initialFormState);
    const [isPending, setIsPending] = useState(false);

    if (result?.success) {
        return (
            <Alert>
                <AlertTitle>Ajout du compte client avec succès</AlertTitle>
            </Alert>
        );
    }

    return (
        <form
            onSubmit={async (event) => {
                event.preventDefault();
                setIsPending(true);
                const outcome = await addClientAction(form);
                setIsPending(false);
                setResult(outcome);
            }}
            className="flex flex-col gap-4"
        >
            <p className="text-xs text-muted-foreground">Tous les champs sont obligatoires.</p>

            <FormError result={result} />

            <Field>
                <Label htmlFor="city">Ville</Label>
                <OptionSelect
                    id="city"
                    options={cities}
                    value={form.cityId}
                    placeholder="Sélectionner votre ville"
                    onChange={(cityId) => setForm((prev) => ({ ...prev, cityId }))}
                />
            </Field>


            <Button type="submit" size="lg" className="h-10 w-full" disabled={isPending}>
                {isPending ? "Création…" : "Créer mon compte client"}
                <ArrowRightIcon aria-hidden />
            </Button>
        </form>
    );
}