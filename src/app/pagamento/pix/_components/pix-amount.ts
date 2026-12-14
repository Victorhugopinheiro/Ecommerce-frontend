export function readPixAmount(payload: string): number | null {
    let index = 0;

    while (index + 4 <= payload.length) {
        const id = payload.slice(index, index + 2);
        const length = Number(payload.slice(index + 2, index + 4));
        if (!Number.isInteger(length) || length < 0) return null;

        const start = index + 4;
        const end = start + length;
        if (end > payload.length) return null;

        if (id === "54") {
            const amount = Number(payload.slice(start, end).replace(",", "."));
            if (!Number.isFinite(amount) || amount < 0) return null;
            return amount;
        }

        index = end;
    }

    return null;
}

export function formatPixAmount(amount: number) {
    return new Intl.NumberFormat("pt-BR", {
        style: "currency",
        currency: "BRL",
    }).format(amount);
}

export function pixQrSrc(encodedImage: string) {
    const base64 = encodedImage
        .replace(/^data:image\/[a-zA-Z0-9.+-]+;base64,/, "")
        .replace(/\s/g, "");

    if (!/^[A-Za-z0-9+/=]+$/.test(base64)) return null;
    return `data:image/png;base64,${base64}`;
}
