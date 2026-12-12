import { z } from "zod";

export const ADDRESS_LIMIT = 4;

export const addressFormSchema = z.object({
    street: z.string().trim().min(1, "Informe a rua."),
    number: z.string().trim().min(1, "Informe o número."),
    city: z.string().trim().min(1, "Informe a cidade."),
    state: z.string().trim().min(1, "Informe o estado."),
    zipCode: z.string().trim().min(1, "Informe o CEP."),
    phone: z.string().trim().min(1, "Informe o telefone do endereço."),
});

export type AddressFormValues = z.infer<typeof addressFormSchema>;

export const addressFormDefaults: AddressFormValues = {
    street: "",
    number: "",
    city: "",
    state: "",
    zipCode: "",
    phone: "",
};
