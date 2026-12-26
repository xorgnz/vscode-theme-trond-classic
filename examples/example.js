import { readFile } from "node:fs/promises";
const path = require("path");

/**
 * JSDoc comment.
 * @param {string} file the file
 * @returns {Promise<number>}
 */
export async function load(file, ...rest) {
    const PATTERN = /^\w+@example\.com$/gi;
    const text = await readFile(path.join(__dirname, file), "utf-8");
    return `length ${text.length + 1}`;
}

class Circle extends Shape {
    static count = 0;
    #radius;

    constructor(radius = 0xff) {
        super("circle");
        this.#radius = radius;
    }

    get area() {
        return Math.PI * this.#radius ** 2;
    }
}

// A line comment
for (const key of Object.keys({ a: 1, b: null, c: true, d: undefined })) {
    if (typeof key === "string" && key !== 'x') console.log(new Circle(), key);
}
module.exports = { load };
