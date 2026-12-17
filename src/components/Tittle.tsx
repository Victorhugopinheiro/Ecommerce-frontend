
interface TitleProps {
    title1: string;
    title2: string;
}

function Tittle({ title1, title2 }: TitleProps) {
    return (
        <div className="my-10 flex items-center justify-start gap-2">

            {title1 ? <p className="text-xl md:text-3xl font-black text-gray-600">{title1}</p> : null}
            {title2 ? <p className=" text-2xl text-black md:text-3xl font-medium">{title2}</p> : null}

            <div className="h-px w-2 bg-gold font-medium md:w-10" />
        </div>
    )
}

export default Tittle