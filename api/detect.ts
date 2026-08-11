import type { VercelRequest, VercelResponse } from "@vercel/node";

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  const apiKey = process.env.VITE_ROBOFLOW_API_KEY;
  if (!apiKey) {
    return res.status(500).json({ error: "API key tidak dikonfigurasi di server" });
  }

  const { imageBase64 } = req.body;
  if (!imageBase64) {
    return res.status(400).json({ error: "imageBase64 diperlukan" });
  }

  const WORKFLOW_ID = "road-damage-dataset-vroad-damage-dataset-8jvz5-nsgqo-1-rfdetr-small-t1-logic";
  const url = `https://serverless.roboflow.com/ekadelaaa-gmail-com/workflows/${WORKFLOW_ID}`;

  const roboflowRes = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      api_key: apiKey,
      inputs: {
        image: { type: "base64", value: imageBase64 },
      },
    }),
  });

  const data = await roboflowRes.json();

  if (!roboflowRes.ok) {
    return res.status(roboflowRes.status).json(data);
  }

  return res.status(200).json(data);
}
