import express from "express";
import { AppDataSource } from "./datasource";
import cors from "cors";

const app = express();
const PORT = 8888;
app.use(express.json());
app.use(cors());

const listRepository = AppDataSource.getRepository("List");

app.get("/", (req, res) => {
  res.send("Hello, World!");
});

app.post("/lists", async (req, res) => {
  try {
  const { title } = req.body;

  const maxPositionListArray = await listRepository.find({
    order: {
      position: "DESC",
    },
    take: 1,
  })

  const maxPositionList = maxPositionListArray[0];

  const nextPosition = maxPositionList != null ? maxPositionList.position + 1 : 0;

  const list = await listRepository.save({
    title,
    position: nextPosition,
  });

  res.status(201).json(list);
} catch (error) {
  console.error("リスト作成エラー:", error);
  res.status(500).json({ message: "サーバーエラーが発生しました。" });
}
});

app.get("/lists", async (req, res) => {
  try {
  const lists = await listRepository.find({
    order: {
      position: "ASC",
    },
  });
  res.status(200).json(lists);
} catch (error) {
  console.error("リスト取得エラー:", error);
  res.status(500).json({ message: "サーバーエラーが発生しました。" });
}
});

AppDataSource.initialize().then(() => {
    console.log("データベース接続が成功しました。");
    app.listen(PORT, () => {
        console.log(`サーバーがポート ${PORT} で起動しました。`);
    });
  });

