import { getStore } from "@netlify/blobs";

export default async (req) => {
  const url = new URL(req.url);
  const raw = (url.searchParams.get("id") || "").trim().toUpperCase().replace(/[^0-9A-Z]/g, "");
  if (!raw) {
    return Response.json({ ok: false, error: "缺少取件号" }, { status: 400 });
  }

  const store = getStore("hrft-orders");
  const data = await store.get(raw, { type: "json" });
  if (!data) {
    return Response.json({ ok: false, error: "取件号不存在或已过期" }, { status: 404 });
  }

  return Response.json({
    ok: true,
    code: raw,
    charms: Array.isArray(data.charms) ? data.charms : [],
    gogma: Array.isArray(data.gogma) ? data.gogma : [],
    ts: data.ts || 0,
  });
};
