"use client";

import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/shared/ui/select";

interface OptionSelectProps {
    id: string;
    options: { id: string; name: string }[];
    value: string;
    placeholder: string;
    onChange: (id: string) => void;
}

export function OptionSelect({ id, options, value, placeholder, onChange }: OptionSelectProps) {
    return (
        <Select
            items={options.map((option) => ({ label: option.name, value: option.id }))}
            value={value || null}
            onValueChange={(selected) => onChange(selected ?? "")}
        >
            <SelectTrigger id={id}>
                <SelectValue placeholder={placeholder} />
            </SelectTrigger>
            <SelectContent>
                {options.map((option) => (
                    <SelectItem key={option.id} value={option.id}>{option.name}</SelectItem>
                ))}
            </SelectContent>
        </Select>
    );
}
