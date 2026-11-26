import { readFileSync, writeFileSync, existsSync, mkdirSync } from 'fs';
import { join, dirname } from 'path';
import { homedir } from 'os';
function getAlarmsPath() {
    const configDir = join(homedir(), '.config', 'geizhals-api');
    return join(configDir, 'alarms.json');
}
function ensureConfigDir() {
    const configDir = join(homedir(), '.config', 'geizhals-api');
    if (!existsSync(configDir)) {
        mkdirSync(configDir, { recursive: true });
    }
}
function loadAlarms() {
    const path = getAlarmsPath();
    ensureConfigDir();
    if (!existsSync(path)) {
        return { alarms: [] };
    }
    try {
        const data = readFileSync(path, 'utf-8');
        return JSON.parse(data);
    }
    catch {
        return { alarms: [] };
    }
}
function saveAlarms(config) {
    const path = getAlarmsPath();
    ensureConfigDir();
    writeFileSync(path, JSON.stringify(config, null, 2));
}
function generateAlarmId() {
    return `alarm_${Date.now()}_${Math.random().toString(36).substring(2, 9)}`;
}
export function setPriceAlarm(itemUrl, targetPrice) {
    const config = loadAlarms();
    const alarm = {
        id: generateAlarmId(),
        targetPrice,
        itemUrl,
        createdAt: new Date().toISOString(),
        enabled: true,
    };
    config.alarms.push(alarm);
    saveAlarms(config);
    return alarm;
}
export function setPriceAlarmForCategory(category, targetPrice, filters) {
    const config = loadAlarms();
    const alarm = {
        id: generateAlarmId(),
        targetPrice,
        category,
        filters,
        createdAt: new Date().toISOString(),
        enabled: true,
    };
    config.alarms.push(alarm);
    saveAlarms(config);
    return alarm;
}
export function setPriceAlarmForSubCategory(subCategory, targetPrice, filters) {
    const config = loadAlarms();
    const alarm = {
        id: generateAlarmId(),
        targetPrice,
        subCategory,
        filters,
        createdAt: new Date().toISOString(),
        enabled: true,
    };
    config.alarms.push(alarm);
    saveAlarms(config);
    return alarm;
}
export function setPriceAlarmForCategoryWithFilter(category, filters, targetPrice) {
    return setPriceAlarmForCategory(category, targetPrice, filters);
}
export function setPriceAlarmForSubCategoryWithFilter(subCategory, filters, targetPrice) {
    return setPriceAlarmForSubCategory(subCategory, targetPrice, filters);
}
export function setPriceAlarmForCategoryAndSubCategory(category, subCategory, filters, targetPrice) {
    const config = loadAlarms();
    const alarm = {
        id: generateAlarmId(),
        targetPrice,
        category,
        subCategory,
        filters,
        createdAt: new Date().toISOString(),
        enabled: true,
    };
    config.alarms.push(alarm);
    saveAlarms(config);
    return alarm;
}
export function getActiveAlarms() {
    const config = loadAlarms();
    return config.alarms.filter(alarm => alarm.enabled);
}
export function getAllAlarms() {
    const config = loadAlarms();
    return config.alarms;
}
export function removeAlarm(id) {
    const config = loadAlarms();
    const index = config.alarms.findIndex(alarm => alarm.id === id);
    if (index === -1) {
        return false;
    }
    config.alarms.splice(index, 1);
    saveAlarms(config);
    return true;
}
export function disableAlarm(id) {
    const config = loadAlarms();
    const alarm = config.alarms.find(a => a.id === id);
    if (!alarm) {
        return false;
    }
    alarm.enabled = false;
    saveAlarms(config);
    return true;
}
export function enableAlarm(id) {
    const config = loadAlarms();
    const alarm = config.alarms.find(a => a.id === id);
    if (!alarm) {
        return false;
    }
    alarm.enabled = true;
    saveAlarms(config);
    return true;
}
export function clearAllAlarms() {
    saveAlarms({ alarms: [] });
}
