import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

type OrderCardProps = {
    status: string;
    orderNumber: string;
    totalLabel: string;
    imageUrl?: string;
    imageAlt: string;
    isBuyingAgain?: boolean;
    onBuyAgain: () => void;
};

export function OrderCard({
    status,
    orderNumber,
    totalLabel,
    imageUrl,
    imageAlt,
    isBuyingAgain = false,
    onBuyAgain,
}: OrderCardProps) {
    return (
        <Card className="w-full gap-0 py-0">
            <div className="flex flex-col gap-8 p-6">
                <div className="flex size-28 items-center justify-center overflow-hidden rounded-lg bg-muted p-2">
                    {imageUrl ? (
                        <img src={imageUrl} alt={imageAlt} className="max-h-full max-w-full object-contain" />
                    ) : null}
                </div>

                <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                    <div className="flex min-w-0 flex-col gap-1">
                        <p className="text-base font-bold text-foreground">{status}</p>
                        <p className="text-sm text-muted-foreground">
                            #{orderNumber} · {totalLabel}
                        </p>
                    </div>

                    <Button
                        type="button"
                        variant="outline"
                        size="lg"
                        className="rounded-full border-destructive px-4 text-destructive hover:bg-destructive/10 hover:text-destructive"
                        disabled={isBuyingAgain}
                        onClick={onBuyAgain}
                    >
                        Comprar novamente
                    </Button>
                </div>
            </div>
        </Card>
    );
}
