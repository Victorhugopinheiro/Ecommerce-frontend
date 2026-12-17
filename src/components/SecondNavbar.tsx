import { HeartHandshakeIcon, Truck, Undo2 } from "lucide-react"


function SecondNavbar() {
    return (
        <div className="flex justify-evenly bg-navy py-1 text-white">
            <div className="flex items-center gap-2">
                <p className="text-center text-sm">Envio grátis para todo o Brasil!</p>
                <Truck className="text-gold" />
            </div>

              <div className="hidden items-center gap-2 md:flex">
                <p className="text-center text-sm">Trocas e devoluções em até 7 dias!</p>
                <Undo2 className="text-gold" />
            </div>

              <div className="hidden items-center gap-2 md:flex">
                <p className="text-center text-sm">Parcele suas compras em até 12x!</p>
                <HeartHandshakeIcon className="text-gold" />
            </div>
            
        </div>
    )
}

export default SecondNavbar