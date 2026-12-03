export type Lang = "it" | "en";
export type Axis = "e" | "a" | "c" | "s";
export type Weights = Record<Axis, number>;
export type Scores = Record<Axis, number>;
export type L = Record<Lang, string>;

export const AXES: Axis[] = ["e", "a", "c", "s"];
