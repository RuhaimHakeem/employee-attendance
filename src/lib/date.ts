import dayjs from "dayjs";
import customParseFormat from "dayjs/plugin/customParseFormat";
import utc from "dayjs/plugin/utc";
import timezone from "dayjs/plugin/timezone";
dayjs.extend(utc);
dayjs.extend(timezone);
dayjs.extend(customParseFormat);

const APP_TIMEZONE = "Asia/Colombo";

const DATE_KEY_FORMAT = "YYYY-MM-DD";

export function getTodayDateKey() {
  return dayjs().tz(APP_TIMEZONE).format(DATE_KEY_FORMAT);
}

export function getDateRangeForDateKey(dateKey: string) {
  const start = parseDateKey(dateKey).tz(APP_TIMEZONE).startOf("day");

  const end = start.add(1, "day");

  return {
    start: start.toDate(),
    end: end.toDate(),
  };
}

export function addDaysToDateKey(dateKey: string, days: number) {
  return parseDateKey(dateKey)
    .tz(APP_TIMEZONE)
    .add(days, "day")
    .format(DATE_KEY_FORMAT);
}

export function formatDateLabel(dateKey: string) {
  return parseDateKey(dateKey).tz(APP_TIMEZONE).format("ddd, MMM D, YYYY");
}

export function formatTime(date: Date) {
  return dayjs(date).tz(APP_TIMEZONE).format("hh:mm A");
}

function parseDateKey(dateKey: string) {
  return dayjs(dateKey, DATE_KEY_FORMAT);
}
