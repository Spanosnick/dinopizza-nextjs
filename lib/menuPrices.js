// Single source for "which size costs what", built from products.json.
// Used by the menu cards, page metadata, JSON-LD and /llms.txt.
import data from "@/data/products.json";
import el from "@/messages/el.json";
import en from "@/messages/en.json";

const BASE_URL = "https://dinopizza.gr";
const MESSAGES = {el, en};

const productsOf = (category) => [
    ...(category.subcategories?.flatMap((sub) => sub.products) ?? []),
    ...(category.products ?? []),
];

const productUrl = (category, product, locale) =>
    `${BASE_URL}/${locale}/menu/${category.slug[locale]}/${product.slug[locale]}`;

const priceOptions = (product, locale) =>
    product.sizes?.length
        ? product.sizes.map(({size, price}) => ({label: MESSAGES[locale].ProductDetails[size], price}))
        : [{label: null, price: product.price}];

export const priceText = (product, locale) =>
    priceOptions(product, locale)
        .map(({label, price}) => (label ? `${label}: ${price}€` : `${price}€`))
        .join(", ");

export function findMenuEntry(categorySlug, productSlug, locale) {
    const category = data.categories.find((c) => c.slug[locale] === categorySlug);
    const product = category && productsOf(category).find((p) => p.slug[locale] === productSlug);
    return product ? {category, product} : null;
}

export const menuItemJsonLd = (category, product, locale) => ({
    "@type": "MenuItem",
    name: product.name[locale],
    description: product.description?.[locale],
    url: productUrl(category, product, locale),
    offers: priceOptions(product, locale).map(({label, price}) => ({
        "@type": "Offer",
        ...(label && {name: label}),
        price: Number(price).toFixed(2),
        priceCurrency: "EUR",
    })),
});

export const menuJsonLd = (locale) => ({
    "@context": "https://schema.org",
    "@type": "Menu",
    name: `Dino Pizza - ${MESSAGES[locale].MenuPage.pageTitle}`,
    url: `${BASE_URL}/${locale}/menu`,
    inLanguage: locale,
    hasMenuSection: data.categories.map((category) => ({
        "@type": "MenuSection",
        name: category.name[locale],
        ...(category.subcategories && {
            hasMenuSection: category.subcategories.map((sub) => ({
                "@type": "MenuSection",
                name: sub.name[locale],
                hasMenuItem: sub.products.map((p) => menuItemJsonLd(category, p, locale)),
            })),
        }),
        ...(category.products && {
            hasMenuItem: category.products.map((p) => menuItemJsonLd(category, p, locale)),
        }),
    })),
});

function menuMarkdown(locale) {
    const line = (category) => (product) =>
        `- [${product.name[locale]}](${productUrl(category, product, locale)}): ${priceText(product, locale)}` +
        (product.description?.[locale] ? ` (${product.description[locale]})` : "");

    return data.categories.map((category) => [
        `### ${category.name[locale]}`,
        ...(category.subcategories ?? []).flatMap((sub) => [
            `#### ${sub.name[locale]}`,
            ...sub.products.map(line(category)),
        ]),
        ...(category.products ?? []).map(line(category)),
    ].join("\n")).join("\n\n");
}

export const llmsText = () => `# Dino Pizza

> Pizzeria in Vasiliko, Evia, Greece. Full menu with the price of every size, in EUR.

## Μενού (Ελληνικά)

${menuMarkdown("el")}

## Menu (English)

${menuMarkdown("en")}
`;
