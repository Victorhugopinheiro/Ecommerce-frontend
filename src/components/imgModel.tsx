import Link from "next/link";


interface ImgModelProps {
    url?: string;
    title: string;
    price: string;
    currency?: string;
    id?:string
    oldPrice?: string | number;
    installments?: number;
}

const format = (value: string | number) =>
    Number(value).toLocaleString("pt-BR", { minimumFractionDigits: 2, maximumFractionDigits: 2 });

function ImgModel({ price, title, url, currency, id, oldPrice, installments = 12 }: ImgModelProps) {

    const priceNumber = Number(price);
    const symbol = currency ? `${currency} ` : "R$ ";
    return (
        <Link href={`/product/${id}`} className="flex h-full w-full min-w-0 flex-col items-center justify-between gap-2 rounded-lg bg-white p-3 shadow-md transition-shadow duration-300 hover:shadow-lg">
            {url ? (
                <div className="w-full overflow-hidden">
                    <img className="h-auto w-full transition ease-in-out hover:scale-110" src={url} alt={title} />
                </div>
            ) : null}

            <div className="flex w-full flex-col items-start">
                <h2 className="line-clamp-2 pb-1 pt-2 text-sm">{title}</h2>
                <div className="flex justify-evenly  items-baseline gap-2">
                    <p className="text-black text-lg font-semibold">{symbol}{format(price)}</p>
                    {oldPrice !== undefined && Number(oldPrice) >= priceNumber && (
                        <p className="text-gray-400 text-sm line-through">{symbol}{format(oldPrice)}</p>
                    )}
                </div>
                {priceNumber > 0 && (
                    <p className="text-xs text-gray-500">
                        ou <span className="font-semibold">{installments}x</span> de{" "}
                        <span className="font-semibold">{symbol}{format(priceNumber / installments)}</span>
                    </p>
                )}
            </div>

        </Link>
    )
}

export default ImgModel