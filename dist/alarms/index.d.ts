import type {PriceAlarm} from '../types/index.js'
export declare function setPriceAlarm(
	itemUrl: string,
	targetPrice: number,
): PriceAlarm
export declare function setPriceAlarmForCategory(
	category: string,
	targetPrice: number,
	filters?: Record<string, string>,
): PriceAlarm
export declare function setPriceAlarmForSubCategory(
	subCategory: string,
	targetPrice: number,
	filters?: Record<string, string>,
): PriceAlarm
export declare function setPriceAlarmForCategoryWithFilter(
	category: string,
	filters: Record<string, string>,
	targetPrice: number,
): PriceAlarm
export declare function setPriceAlarmForSubCategoryWithFilter(
	subCategory: string,
	filters: Record<string, string>,
	targetPrice: number,
): PriceAlarm
export declare function setPriceAlarmForCategoryAndSubCategory(
	category: string,
	subCategory: string,
	filters: Record<string, string>,
	targetPrice: number,
): PriceAlarm
export declare function getActiveAlarms(): PriceAlarm[]
export declare function getAllAlarms(): PriceAlarm[]
export declare function removeAlarm(id: string): boolean
export declare function disableAlarm(id: string): boolean
export declare function enableAlarm(id: string): boolean
export declare function clearAllAlarms(): void
