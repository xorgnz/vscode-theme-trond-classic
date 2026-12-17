import { readFile } from "fs/promises";
import type { Request, Response } from "express";
import * as path from "path";

/**
 * JSDoc comment for the interface.
 * @template T the item type
 */
export interface Repository<T> {
    readonly name: string;
    optional?: number;
    get(id: number): Promise<T | undefined>;
}

// A line comment
type Maybe<T> = T | null | undefined;
type Mapped<T> = { [K in keyof T]?: T[K] };
type Callback = (error: Error | null, data?: string) => void;

export enum Level {
    Low = 1,
    Medium,
    High = "HIGH",
}

const MAX = 100;
const RATIO = 3.14159;
const HEX = 0xff;
const BIG = 1_000_000n;
const PATTERN = /^(?<name>\w+)@example\.com$/gi;
const single = 'single "quoted"';
const double = "double 'quoted'\n";
const template = `Template ${MAX + 1} and ${single.toUpperCase()}`;

function decorator(target: unknown, key: string): void {}

export abstract class Shape {
    protected static count = 0;
    constructor(public readonly name: string, private id: number = 0) {}
    abstract area(): number;
}

@sealed
export class Circle extends Shape implements Repository<Circle> {
    private _radius: number;
    readonly name = "circle";

    constructor(radius: number) {
        super("circle");
        this._radius = radius;
    }

    get radius(): number {
        return this._radius;
    }

    set radius(value: number) {
        this._radius = value;
    }

    area(): number {
        return Math.PI * this._radius ** 2;
    }

    async get(id: number): Promise<Circle | undefined> {
        return undefined;
    }
}

function sealed(constructor: Function) {
    Object.seal(constructor);
}

export async function load<T extends object>(file: string, fallback?: T): Promise<T> {
    try {
        const text = await readFile(path.join(__dirname, file), "utf-8");
        return JSON.parse(text) as T;
    } catch (error: unknown) {
        if (error instanceof Error && error.message.includes("ENOENT")) {
            return fallback ?? ({} as T);
        }
        throw error;
    } finally {
        console.log("done");
    }
}

export const handler = (req: Request, res: Response): void => {
    const { id, ...rest } = req.params;
    const items = [1, 2, 3].map((n) => n * 2).filter(Boolean);
    let counter = 0;

    for (const item of items) {
        if (item > 2 && counter < 5 || item === 4) {
            counter++;
        } else if (typeof item === "string") {
            continue;
        } else {
            break;
        }
    }

    switch (Level.Low) {
        case Level.Low:
            res.status(200).json({ ok: true, id, rest });
            break;
        default:
            res.sendStatus(500);
    }
};

declare global {
    interface Window { myGlobal: string }
}

export default Circle;
