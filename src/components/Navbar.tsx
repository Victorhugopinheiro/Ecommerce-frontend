'use client'

import Link from "next/link";
import { usePathname } from "next/navigation";

import cavernaNerds from '../../public/LogoGta.jpg'
import dropdownIcon from '../../public/dropdown_icon.png'
import { useContext, useState } from 'react'
import { ShopContext } from '../context/ShopContext'
import { AuthContext } from '../context/authContext'
import SecondNavbar from './SecondNavbar'
import Search from './Search'
import SearchMobile from './SearchMobile'
import { Menu, ShoppingCart, User, } from 'lucide-react'
import { ShoppingBag } from 'lucide-react'
import Image from 'next/image'
import { AccountMenuDialog } from '@/components/account-menu-dialog'
import { CartSheet } from '@/components/cart/cart-sheet'
import { useGettingProductCartHook } from '@/hooks/GettingProductCart'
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
    const { authenticated, user } = useContext(AuthContext)!;
    const { data } = useGettingProductCartHook(authenticated);
    const items = data?.cart ?? [];


    if (pathname.startsWith("/checkout")) {
        return null;
    }

    return (
        <div className='relative bg-black   w-full'>
            <div className='md:relative  max-h-96 w-full  '>
                <SecondNavbar />
                <div className='flex flex-col'>

                    <div className='flex justify-evenly items-center py-5 px-4 font-medium'>
                        <Link href={'/'}><Image className='w-36' src={cavernaNerds} alt='' /></Link>

                        <Search />



                        <div className='flex gap-5 items-center'>


                            {authenticated ? (
                                <AccountMenuDialog name={user?.name} email={user?.email} />
                            ) : (
                                <Link href={'/login'} aria-label="Entrar">
                                    <User color="white" size={25} className='cursor-pointer' />
                                </Link>
                            )}

                            <button
                                type="button"
                                onClick={() => setCartToggle(!cartToggle)}
                                className="relative"
                                aria-label="Abrir carrinho"
                            >
                                <ShoppingCart color="white" size={25} />
                                <p className='absolute right-1.25 bottom-1.25 w-4 text-center leading-4 bg-green-700 text-black rounded-full aspect-square text-[8px]'>{items.length}</p>
                            </button>

                            <Menu color="white" onClick={() => setControlMenu(true)} className='w-5 md:hidden' />
                        </div>
                        {controlMenu && (
                            <div className={`absolute md:hidden h-full min-h-[calc(100vh)] top-0 z-50 right-0 bottom-0 bg-white overflow-hidden transition-all  ${controlMenu ? 'w-full' : 'w-0'} `}>

                                <div className='flex flex-col h-full text-gray-600'>

                                    <div onClick={() => setControlMenu(false)} className='flex gap-6 items-center w-fit p-2 cursor-pointer hover:text-black'>
                                        <Image src={dropdownIcon} alt='Dropdown' className='h-4 rotate-180' />
                                        <p >Voltar</p>
                                    </div>

                                    <Link onClick={() => setControlMenu(false)} href={'/'} className={'py-2 pl-6 border-b hover:text-green-700'}>HOME</Link>
                                    <Link onClick={() => setControlMenu(false)} href={'/collection'} className={'py-2 pl-6 border-b hover:text-green-700'}>COLEÇÃO</Link>

                                    <Link onClick={() => setControlMenu(false)} href={'/about'} className={'py-2 pl-6 border-b hover:text-green-700'}>SOBRE</Link>
                                    <Link onClick={() => setControlMenu(false)} href={'/contact'} className={'py-2 pl-6 border-b hover:text-green-700'}>CONTATO</Link>

                                </div>


                            </div>
                        )}


                    </div>

                    <div className='flex justify-center p-4'>
                        <ul className='hidden md:flex gap-8 text-sm text-white'>
                            {categoryLinks.map((link) => (
                                <li key={link.label}>
                                    <Link href={link.to} className='uppercase hover:text-green-700 hover:underline underline-offset-4'>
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