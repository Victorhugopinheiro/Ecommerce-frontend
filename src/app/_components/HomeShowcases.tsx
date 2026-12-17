"use client";

import { useEffect } from "react";
import { toast } from "react-toastify";
import FranchiseStrip from "./FranchiseStrip";
import GtaSpotlight from "./GtaSpotlight";
import LastestsCollections from "./LatestCollections";
import { useHomeShowcase } from "@/hooks/gettingHomeShowcase";

export function HomeShowcases() {
    const { data, isPending, isError } = useHomeShowcase();

   

    useEffect(() => {
        if (isError) {
            toast.error("Erro ao carregar produtos.");
        }
    }, [isError]);

    if (isPending || isError || !data) {
        return null;
    }

    const hasFranchiseStrip = data.marvel.length > 0 || data.dc.length > 0;

    return (
        <>
            {data.bestsellers.length > 0 ? (
                <div className="container mx-auto">
                    <LastestsCollections products={data.bestsellers} />
                </div>
            ) : null}
            {data.gtaVi.length > 0 ? <GtaSpotlight products={data.gtaVi} /> : null}
            {hasFranchiseStrip ? (
                <>
                    <FranchiseStrip title="Universo Marvel & DC: Produtos para fãs de verdade!" products={data.marvel} />
                    <FranchiseStrip title="DC" products={data.dc} />
                </>
            ) : null}
        </>
    );
}
