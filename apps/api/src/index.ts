import express from "express";

const app = express();
const port = Number(process.env.PORT ?? 4000);

app.get("/health", (_req, res) => {
  res.json({ ok: true, service: "leadmorph-ai-api" });
});

app.listen(port, () => {
  console.log(`LeadMorph-AI API listening on port ${port}`);
});
