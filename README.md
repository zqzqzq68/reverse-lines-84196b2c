# Reverse the lines of a file

A Node 22 program (`main.ts`) that reads a UTF-8 text file and writes its
lines in reverse order, byte for byte. Only LF ends a line; every other
byte, including CR and a leading U+FEFF, stays with its line. A trailing
LF ends the last line with no empty line after it, a final line without
an LF gains one, and an empty input produces empty output.

Run it with an input path to write the result to standard output:

```sh
node main.ts input.txt
```

With no argument it reads the single `.in` file in `/input` and writes
the matching `.out` file in `/output`, synchronously.
