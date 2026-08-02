import { ParamsDictionary } from "express-serve-static-core";

export function getRouteParam(
  params: ParamsDictionary,
  name: string
): string {
  const value = params[name];
  if (typeof value === "string") return value;
  if (Array.isArray(value)) return value[0];
  return "";
}
