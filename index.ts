import express from "express";
import { AppDataSource } from "./datasource";
import cors from "cors";

const app = express();
const PORT = 8888;
app.use(express.json());
app.use(cors());

app.get("/", (req, res) => {
  res.send("Hello, World!");
});

AppDataSource.initialize().then(() => {
    console.log("データベース接続が成功しました。");
    app.listen(PORT, () => {
        console.log(`サーバーがポート ${PORT} で起動しました。`);
    });
  });

