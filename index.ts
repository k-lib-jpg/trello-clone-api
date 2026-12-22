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

app.get("/lists/:id", async (req, res) => {
  try {
    const id = parseInt(req.params.id);

  const existingList = await listRepository.findOne({ where: { id} });

  if (existingList) {
    res.status(404).json({ message: "リストが見つかりません。" })
    return;
  }

  await listRepository.delete({ id });

  res.status(200).json({ message: "リストが削除されました。" });
  } catch (error) {
    console.error("リスト削除エラー:", error);
    res.status(500).json({ message: "サーバーエラーが発生しました。" });
  }
})

app.put("/lists/:id", async (req, res) => {
  try {
    const { lists } =req.body;
    const listArray = Array.isArray(lists) ? lists : [lists];

    for await (const list of listArray) {
      await listRepository.save(list);
    }

    const updatedLists = await listRepository.findBy({
      id: listArray.map((list) => list.id),
    });

    res.status(200).json(updatedLists);
  } catch (error) {
    console.error("リスト更新エラー:", error);
    res.status(500).json({ message: "サーバーエラーが発生しました。" }); 
  } 
});

AppDataSource.initialize().then(() => {
    console.log("データベース接続が成功しました。");
    app.listen(PORT, () => {
        console.log(`サーバーがポート ${PORT} で起動しました。`);
    });
  });

