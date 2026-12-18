"use client";

import { useEffect } from "react";
import { toast } from "react-toastify";
import FranchiseStrip from "./FranchiseStrip";
import GtaSpotlight from "./GtaSpotlight";
import LastestsCollections from "./LatestCollections";
import { useHomeShowcase } from "@/hooks/gettingHomeShowcase";
import bannerChooseYourSideDesktop from "../../../public/chooseYourSideBannerEffect.jpg";
import bannerChooseYourSideMobile from "../../../public/bannerChooseYourSideMobile.jpg";
import bannerHarryPotterDesktop from "../../../public/HarryPottemBannerGemini.jpeg";
import bannerHarryPotterMobile from "../../../public/harryPotterBannerMobile.jpeg";

export function HomeShowcases() {


    const DcandMarvelBanner = {
        desktop: bannerChooseYourSideDesktop.src,
        mobile: bannerChooseYourSideMobile.src,
    }
    const harryPotterBanner = {
        desktop: bannerHarryPotterDesktop.src,
        mobile: bannerHarryPotterMobile.src,
    }
    const { data, isPending, isError } = useHomeShowcase();



    useEffect(() => {
        if (isError) {
            toast.error("Erro ao carregar produtos.");
        }
    }, [isError]);

    if (isPending || isError || !data) {
        return null;
    }

    const marvelAndDc = data.marvelandDC?.length && data.marvelandDC.length > 0;
    const harryPotter = data.harryPotter?.length && data.harryPotter.length > 0;
    console.log(data.latest);
    console.log(data)
    return (
        <>
            {data.bestsellers.length > 0 ? (
                <div className="container mx-auto">
                    <LastestsCollections products={data.bestsellers} />
                </div>
            ) : null}

            {harryPotter ? <FranchiseStrip bannerDesktop={harryPotterBanner.desktop} bannerMobile={harryPotterBanner.mobile} title="Entre no mundo de Harry Potter: Produtos mágicos para fãs de todas as idades!
" products={data.harryPotter || []} /> : null}
            {marvelAndDc ? (
                <>
                    <FranchiseStrip bannerDesktop={DcandMarvelBanner.desktop} bannerMobile={DcandMarvelBanner.mobile} title="Universo Marvel & DC: Produtos para fãs de verdade!" products={data.marvelandDC || []} />

                </>
            ) : null}

            
            {data.latest?.length && data.latest.length > 0 ? <GtaSpotlight products={data.latest || []} /> : null}
        </>
    );
}
