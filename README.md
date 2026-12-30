# Streams

A small project for learning Node.js streams with Express. It covers:

- reading a file all at once with `fs.readFile`
- reading a file in chunks with `fs.createReadStream`
- piping a file through `zlib` to compress it
- watching server metrics with `express-status-monitor`

## Requirements

- Node.js 18 or later
- npm

## Getting started

```bash
git clone https://github.com/varunjatavkv-art/Streams.git
cd Streams
npm install
node index.js
```

The server listens on port 8000.

| URL                            | What it shows                               |
| ------------------------------ | ------------------------------------------- |
| `http://localhost:8000/`       | The contents of `sample.txt`                |
| `http://localhost:8000/status` | Live CPU, memory and response time metrics  |

## Project structure

| File         | Purpose                                              |
| ------------ | ---------------------------------------------------- |
| `index.js`   | Express server and stream examples                   |
| `sample.txt` | Input text used by the examples                      |
| `sample.zip` | Output file, rewritten each time the server starts   |

## Concepts

### Buffered read

`fs.readFile` loads the whole file into memory before sending the response:

```js
fs.readFile("./sample.txt", (err, data) => {
  res.send(data);
});
```

### Streamed read

`fs.createReadStream` sends the file one chunk at a time, so memory use stays low even for large files:

```js
const stream = fs.createReadStream("./sample.txt", "utf-8");
stream.on("data", (chunk) => res.write(chunk));
stream.on("end", () => res.end());
```

### Compressing with pipes

`pipe` connects streams so that data flows from one to the next. To gzip a file, chain the calls in order:

```js
fs.createReadStream("./sample.txt")
  .pipe(zlib.createGzip())
  .pipe(fs.createWriteStream("./sample.txt.gz"));
```

## Known issues

- **`sample.zip` is not compressed.** In `index.js`, the gzip pipe is nested inside the first `pipe` call. The inner call returns the write stream, so the file is copied straight into it and skips gzip. The chained form shown above fixes this.
- **The `.zip` extension is misleading.** `zlib.createGzip()` produces gzip data, so the output should be named `.gz`.
- **The streaming route never runs.** Two handlers are registered for `GET /`. The first one (`fs.readFile`) sends the response, so the streaming handler is never reached. Give it a separate path, such as `/stream`, to try it.
