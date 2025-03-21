import { createClient } from "@vercel/edge-config";

// Edge Configクライアントの初期化
export const edgeConfig = createClient(process.env.EDGE_CONFIG);
