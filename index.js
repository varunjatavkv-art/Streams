import express from "express";
import fs from "fs";
import zlib from "zlib";
import status from "express-status-monitor";
import { pipeline } from "stream";

const app = express();
const PORT = 8000;

app.use(status());
app.get("/read", (req, res) => {
  fs.readFile("./sample.txt", "utf-8", (err, data) => {
    if (err) return res.status(500).send("File read error");
    res.send(data);
  });
});

// fs.createReadStream("./sample.txt")
//   .pipe(zlib.createGzip())
//   .pipe(fs.createWriteStream("./sample.zip"));

pipeline(
  fs.createReadStream("./sample.txt"),
  zlib.createGzip(),
  fs.createWriteStream("./sample.txt.gz"),
  (err) => {
    if (err) console.error("Compression failed:", err.message);
  },
);

app.get("/stream", (req, res) => {
  const stream = fs.createReadStream("./sample.txt", "utf-8");
  stream.on("error", () => res.status(500).end("File read error"));
  stream.pipe(res); // ek baar. "data" aur "end" ki zaroorat nahi
});

app.listen(PORT, () => console.log(`server is listening to ${PORT}`));
