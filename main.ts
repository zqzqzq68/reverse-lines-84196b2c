import { existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";

// Reverse the lines of a UTF-8 text file, byte for byte.
// Only LF (0x0A) ends a line. Every other byte, including CR, NUL and
// the bytes of a U+FEFF, belongs to the line it sits in and is copied
// unchanged, so the work is done on raw bytes and never on decoded text:
// decoding could drop a leading BOM or repair bytes, and a text split
// could treat other characters as line ends.
//
// Line rule: a trailing LF ends the last line and no empty line follows
// it; a last line without a trailing LF is still a line and gains one
// in the output. An empty input gives an empty output. Hence the output
// is exactly as long as the input, or one byte longer when the input
// does not end in LF (and is not empty).

function reversedLines(input: Buffer): Buffer {
  if (input.length === 0) {
    return Buffer.alloc(0);
  }

  const endsWithLf = input[input.length - 1] === 0x0a;

  // First pass: count lines so the start offsets fit in one typed array.
  // A line starts at byte 0 and right after every LF that is not the
  // final byte of the file.
  let lineCount = 1;
  for (let i = 0; i < input.length - 1; i++) {
    if (input[i] === 0x0a) {
      lineCount++;
    }
  }

  const starts = new Int32Array(lineCount);
  starts[0] = 0;
  let next = 1;
  for (let i = 0; i < input.length - 1; i++) {
    if (input[i] === 0x0a) {
      starts[next++] = i + 1;
    }
  }

  // Second pass: copy the lines back to front into one preallocated
  // buffer. Each line's bytes exclude its LF; the LF written after it
  // here is the single separator the output asks for.
  const output = Buffer.alloc(input.length + (endsWithLf ? 0 : 1));
  let pos = 0;
  for (let line = lineCount - 1; line >= 0; line--) {
    const start = starts[line];
    // The line runs until its LF, or to the end of the file for a
    // final line that has no LF after it.
    let end: number;
    if (line + 1 < lineCount) {
      end = starts[line + 1] - 1;
    } else {
      end = endsWithLf ? input.length - 1 : input.length;
    }
    input.copy(output, pos, start, end);
    pos += end - start;
    output[pos++] = 0x0a;
  }
  return output;
}

function main(): void {
  const argPath = process.argv[2];
  if (argPath !== undefined) {
    // Brief mode: input path as first argument, result to stdout.
    const result = reversedLines(readFileSync(argPath));
    writeFileSync(1, result);
    return;
  }

  // Grader mode: no argument; the only file in /input is <id>.in and
  // the answer goes to /output/<id>.out, written synchronously so it
  // is complete before the program ends.
  if (existsSync("/input")) {
    const names = readdirSync("/input").filter((name) => name.endsWith(".in"));
    if (names.length > 0) {
      const name = names[0];
      const id = name.slice(0, name.length - 3);
      const result = reversedLines(readFileSync(join("/input", name)));
      mkdirSync("/output", { recursive: true });
      writeFileSync(join("/output", id + ".out"), result);
      return;
    }
  }

  // Fallback: standard input to standard output.
  const result = reversedLines(readFileSync(0));
  writeFileSync(1, result);
}

main();
