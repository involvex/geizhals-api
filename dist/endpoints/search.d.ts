import type { Item, SearchOptions } from '../types/index.js';
export declare function searchItems(query: string, options?: SearchOptions): Promise<Item[]>;
export declare function searchCategories(query: string): Promise<{
    name: string;
    link: string;
}[]>;
