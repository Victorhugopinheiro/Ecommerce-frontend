'use client'

import Link from "next/link";
import { usePathname } from "next/navigation";

import cavernaNerds from '../../public/newLogo.png'
import dropdownIcon from '../../public/dropdown_icon.png'
import { useContext, useState } from 'react'
import { ShopContext } from '../context/ShopContext'
import { useAuth } from '../context/authContext'
import SecondNavbar from './SecondNavbar'
import Search from './Search'
import SearchMobile from './SearchMobile'
import { Handbag, Menu, ShoppingCart } from 'lucide-react'
import Image from 'next/image'
import { AccountMenuDialog } from '@/components/account-menu-dialog'
import { LoginIconButton } from '@/components/login-dialog'
import { CartSheet } from '@/components/cart/cart-sheet'
const categoryMenus = [
    {
        label: 'COLEÇÃO',
        category: 'Men',
    }
]

const categoryLinks = [
    { label: 'Todos produtos', to: '/collection' },
    ...categoryMenus.map((menu) => ({
        label: menu.label,
        to: `/collection?category=${menu.category}`,
    })),
]

const Navbar = () => {
    const pathname = usePathname();
    const [controlMenu, setControlMenu] = useState(false)
    const { cartToggle, setCartToggle } = useContext(ShopContext)!;
    const { status, person } = useAuth();


    if (pathname.startsWith("/checkout")) {
        return null;
    }

    return (
        <div className='relative w-full border-b-2  border-gold  z-50 '>
            <div className='md:relative w-full '>
                <SecondNavbar />
                <div className='flex flex-col justify-center  '>

                    <div className='flex  justify-evenly h-full items-center py-5  max-h-26 px-4 font-medium'>
                        <Link href={'/'}><Image className='w-56' src={cavernaNerds} alt='' /></Link>

                        <Search />



                        <div className='flex gap-5 items-center'>


                            {status === "authenticated" && person ? (
                                <AccountMenuDialog name={person.name} email={person.email} />
                            ) : (
                                <LoginIconButton />
                            )}

                            <button
                                type="button"
                                onClick={() => setCartToggle(!cartToggle)}
                                className="relative"
                                aria-label="Abrir carrinho"
                            >
                                <Handbag className="text-header" size={25} />
                                <p className='absolute -right-1.25 bottom-1.25 aspect-square w-4 rounded-full bg-gold text-center text-[12px] leading-4 text-navy'>0</p>
                            </button>

                            <Menu onClick={() => setControlMenu(true)} className='w-5 text-header md:hidden' />
                        </div>
                        {controlMenu && (
                            <div className={`absolute md:hidden h-full min-h-[calc(100vh)] top-0 z-50 right-0 bottom-0 bg-white overflow-hidden transition-all  ${controlMenu ? 'w-full' : 'w-0'} `}>

                                <div className='flex flex-col h-full text-gray-600'>

                                    <div onClick={() => setControlMenu(false)} className='flex gap-6 items-center w-fit p-2 cursor-pointer hover:text-black'>
                                        <Image src={dropdownIcon} alt='Dropdown' className='h-4 rotate-180' />
                                        <p >Voltar</p>
                                    </div>

                                    <Link onClick={() => setControlMenu(false)} href={'/'} className={'py-2 pl-6 border-b hover:text-header'}>HOME</Link>
                                    <Link onClick={() => setControlMenu(false)} href={'/collection'} className={'py-2 pl-6 border-b hover:text-header'}>COLEÇÃO</Link>

                                    <Link onClick={() => setControlMenu(false)} href={'/about'} className={'py-2 pl-6 border-b hover:text-header'}>SOBRE</Link>
                                    <Link onClick={() => setControlMenu(false)} href={'/contact'} className={'py-2 pl-6 border-b hover:text-header'}>CONTATO</Link>

                                </div>


                            </div>
                        )}


                    </div>

                    <div className='flex  justify-center   p-1 z-50'>
                        <ul className='hidden gap-8 text-sm text-header md:flex'>
                            {categoryLinks.map((link) => (
                                <li key={link.label}>
                                    <Link href={link.to} className='uppercase decoration-gold underline-offset-4 hover:text-navy hover:underline'>
                                        {link.label}
                                    </Link>
                                </li>
                            ))}
                        </ul>

                    </div>

                    <SearchMobile />
                </div>
                <CartSheet />

            </div>
        </div>
    )
}

export default Navbar