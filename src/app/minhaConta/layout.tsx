import { SiteNavbar } from "@/components/site-navbar";
import { Suspense } from "react";
import SideBar from "./_components/sideBar";



export default function MinhaContaLayout({ children }: { children: React.ReactNode }) {
    return (
        <>
            <div className="bg-slate-100">
                <Suspense fallback={null}>
                    <SiteNavbar />
                </Suspense>

                <div className="container mx-auto flex items-start">
                    <SideBar />
                    {children}
                </div>
            </div>
        </>
    )
}