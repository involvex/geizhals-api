import {readFileSync, writeFileSync, existsSync, mkdirSync} from 'fs'
import type {PriceAlarm, PriceAlarmConfig} from '../types/index.js'
import {join, dirname} from 'path'
import {homedir} from 'os'

function getAlarmsPath(): string {
	const configDir = join(homedir(), '.config', 'geizhals-api')
	return join(configDir, 'alarms.json')
}

function ensureConfigDir(): void {
	const configDir = join(homedir(), '.config', 'geizhals-api')
	if (!existsSync(configDir)) {
		mkdirSync(configDir, {recursive: true})
	}
}

function loadAlarms(): PriceAlarmConfig {
	const path = getAlarmsPath()
	ensureConfigDir()

	if (!existsSync(path)) {
		return {alarms: []}
	}

	try {
		const data = readFileSync(path, 'utf-8')
		return JSON.parse(data)
	} catch {
		return {alarms: []}
	}
}

function saveAlarms(config: PriceAlarmConfig): void {
	const path = getAlarmsPath()
	ensureConfigDir()
	writeFileSync(path, JSON.stringify(config, null, 2))
}

function generateAlarmId(): string {
	return `alarm_${Date.now()}_${Math.random().toString(36).substring(2, 9)}`
}

export function setPriceAlarm(
	itemUrl: string,
	targetPrice: number,
): PriceAlarm {
	const config = loadAlarms()

	const alarm: PriceAlarm = {
		id: generateAlarmId(),
		targetPrice,
		itemUrl,
		createdAt: new Date().toISOString(),
		enabled: true,
	}

	config.alarms.push(alarm)
	saveAlarms(config)

	return alarm
}

export function setPriceAlarmForCategory(
	category: string,
	targetPrice: number,
	filters?: Record<string, string>,
): PriceAlarm {
	const config = loadAlarms()

	const alarm: PriceAlarm = {
		id: generateAlarmId(),
		targetPrice,
		category,
		filters,
		createdAt: new Date().toISOString(),
		enabled: true,
	}

	config.alarms.push(alarm)
	saveAlarms(config)

	return alarm
}

export function setPriceAlarmForSubCategory(
	subCategory: string,
	targetPrice: number,
	filters?: Record<string, string>,
): PriceAlarm {
	const config = loadAlarms()

	const alarm: PriceAlarm = {
		id: generateAlarmId(),
		targetPrice,
		subCategory,
		filters,
		createdAt: new Date().toISOString(),
		enabled: true,
	}

	config.alarms.push(alarm)
	saveAlarms(config)

	return alarm
}

export function setPriceAlarmForCategoryWithFilter(
	category: string,
	filters: Record<string, string>,
	targetPrice: number,
): PriceAlarm {
	return setPriceAlarmForCategory(category, targetPrice, filters)
}

export function setPriceAlarmForSubCategoryWithFilter(
	subCategory: string,
	filters: Record<string, string>,
	targetPrice: number,
): PriceAlarm {
	return setPriceAlarmForSubCategory(subCategory, targetPrice, filters)
}

export function setPriceAlarmForCategoryAndSubCategory(
	category: string,
	subCategory: string,
	filters: Record<string, string>,
	targetPrice: number,
): PriceAlarm {
	const config = loadAlarms()

	const alarm: PriceAlarm = {
		id: generateAlarmId(),
		targetPrice,
		category,
		subCategory,
		filters,
		createdAt: new Date().toISOString(),
		enabled: true,
	}

	config.alarms.push(alarm)
	saveAlarms(config)

	return alarm
}

export function getActiveAlarms(): PriceAlarm[] {
	const config = loadAlarms()
	return config.alarms.filter(alarm => alarm.enabled)
}

export function getAllAlarms(): PriceAlarm[] {
	const config = loadAlarms()
	return config.alarms
}

export function removeAlarm(id: string): boolean {
	const config = loadAlarms()
	const index = config.alarms.findIndex(alarm => alarm.id === id)

	if (index === -1) {
		return false
	}

	config.alarms.splice(index, 1)
	saveAlarms(config)
	return true
}

export function disableAlarm(id: string): boolean {
	const config = loadAlarms()
	const alarm = config.alarms.find(a => a.id === id)

	if (!alarm) {
		return false
	}

	alarm.enabled = false
	saveAlarms(config)
	return true
}

export function enableAlarm(id: string): boolean {
	const config = loadAlarms()
	const alarm = config.alarms.find(a => a.id === id)

	if (!alarm) {
		return false
	}

	alarm.enabled = true
	saveAlarms(config)
	return true
}

export function clearAllAlarms(): void {
	saveAlarms({alarms: []})
}
