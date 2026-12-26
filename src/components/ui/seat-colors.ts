import { managerNumber } from "@/lib/league/managers";
import type { Manager } from "@/lib/types";

// Spelled out so Tailwind finds every class.
export const SEAT_BG = [
  "bg-seat-1",
  "bg-seat-2",
  "bg-seat-3",
  "bg-seat-4",
  "bg-seat-5",
  "bg-seat-6",
  "bg-seat-7",
  "bg-seat-8",
  "bg-seat-9",
  "bg-seat-10",
  "bg-seat-11",
  "bg-seat-12",
];

export const SEAT_LINE = [
  "stroke-seat-line-1",
  "stroke-seat-line-2",
  "stroke-seat-line-3",
  "stroke-seat-line-4",
  "stroke-seat-line-5",
  "stroke-seat-line-6",
  "stroke-seat-line-7",
  "stroke-seat-line-8",
  "stroke-seat-line-9",
  "stroke-seat-line-10",
  "stroke-seat-line-11",
  "stroke-seat-line-12",
];

export const SEAT_DOT = [
  "fill-seat-line-1",
  "fill-seat-line-2",
  "fill-seat-line-3",
  "fill-seat-line-4",
  "fill-seat-line-5",
  "fill-seat-line-6",
  "fill-seat-line-7",
  "fill-seat-line-8",
  "fill-seat-line-9",
  "fill-seat-line-10",
  "fill-seat-line-11",
  "fill-seat-line-12",
];

export function seatColor(classes: readonly string[], manager: Pick<Manager, "id" | "seat">): string {
  return classes[(managerNumber(manager) - 1) % classes.length]!;
}
