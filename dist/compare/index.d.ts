import type { ComparisonResult } from '../types/index.js';
export declare function compareItems(itemUrls: string[]): Promise<ComparisonResult>;
export declare function formatComparisonTable(result: ComparisonResult): string;
export declare function formatComparisonJson(result: ComparisonResult): string;
export declare function formatComparisonCsv(result: ComparisonResult): string;
