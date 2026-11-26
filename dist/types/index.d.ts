export interface Category {
    name: string;
    param: string | null;
    img: string;
}
export interface SubCategory extends Category {
}
export interface FilterValue {
    param: string;
    amount: number;
}
export interface Filter {
    [key: string]: FilterValue | {
        amount: number;
    };
}
export interface FilterCategory {
    [name: string]: Record<string, string | number>;
}
export interface Seller {
    name: string;
    price: number;
    lastChecked: string;
    link: string;
    availability: string;
    rating: {
        stars: number;
        ratings: number;
        link: string;
    };
    payment: string[];
}
export interface Item {
    name: string;
    link: string;
    icon?: string;
    price: number;
    offers: number;
    availability: string;
    discount: string;
    ratings: number;
    stars: number;
    sellers?: Seller[];
    specs?: Record<string, string>;
    images?: string[];
}
export interface TopItem extends Item {
    change: number;
    category: string;
    img?: string;
}
export interface SearchOptions {
    minPrice?: number;
    maxPrice?: number;
    availability?: 'inStock' | 'shortTerm';
    shipping?: 'priceIncludeShipping' | 'pickup';
    country?: 'de' | 'at' | 'pl' | 'uk';
    includeDescription?: boolean;
    localOffers?: {
        postalCode: string;
        radius?: number;
    };
    filters?: Record<string, string>;
}
export interface PriceAlarm {
    id: string;
    targetPrice: number;
    itemUrl?: string;
    category?: string;
    subCategory?: string;
    filters?: Record<string, string>;
    createdAt: string;
    enabled: boolean;
}
export interface PriceAlarmConfig {
    alarms: PriceAlarm[];
}
export interface ComparisonResult {
    items: Item[];
    comparison: {
        [key: string]: (string | number | null)[];
    };
    lowestPrice: number | null;
    highestPrice: number | null;
    bestRating: number | null;
}
export type OutputFormat = 'json' | 'csv' | 'table';
export interface CLIOptions {
    output?: OutputFormat;
    format?: OutputFormat;
    category?: string;
    subcategory?: string;
    filter?: string[];
    limit?: number;
}
export declare const BASE_URL = "https://geizhals.de/";
export declare const CATEGORIES: {
    readonly subCat: "m";
    readonly final: "o";
    readonly page: "m";
};
export declare const IDENTIFIERS: {
    readonly filter: "xf";
    readonly country: "hloc";
    readonly minPrice: "bpmin";
    readonly maxPrice: "bqmax";
    readonly shipping: "t";
    readonly availability: "v";
    readonly search: "asuch";
    readonly includeDescription: "asd";
    readonly localOffers: "plz";
    readonly radius: "dist";
};
