import type { Item } from '../types/index.js';
export declare function getItem(url: string): Promise<Item>;
export declare function getItemById(productId: string): Promise<Item>;
export declare function extractItemId(url: string): string | null;
