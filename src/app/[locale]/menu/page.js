
import {AllMenu} from "@/components/About/AllMenu";
import {Suspense} from "react";
import {Loading} from "@/components/Commons/Loading";
import {getPageMetadata} from "@/lib/generateMetadata";
import {menuJsonLd} from "@/lib/menuPrices";
import JsonLd from "@/components/SEO/JsonLd";

export async function generateMetadata({params}) {
    const { locale } = await params
    return getPageMetadata(locale, 'MenuPage');
}

export default async function Menu({params}) {
    const {locale} = await params;
    return <>
        <JsonLd data={menuJsonLd(locale)}/>
        <AllMenu/>
    </>
}
