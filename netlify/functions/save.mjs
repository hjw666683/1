import { getStore } from "@netlify/blobs";

// 10 位取件号：去掉容易看错的 0/O/1/I/l，剩 32 个字符
const ALPHABET = "23456789ABCDEFGHJKLMNPQRSTUVWXYZ";

function makeCode() {
  const bytes = new Uint8Array(10);
  crypto.getRandomValues(bytes);
  let s = "";
  for (let i = 0; i < 10; i++) s += ALPHABET[bytes[i] % ALPHABET.length];
  return s;
}

export default async (req) => {
  if (req.method !== "POST") {
    return new Response(JSON.stringify({ ok: false, error: "POST only" }), {
      status: 405,
      headers: { "content-type": "application/json" },
    });
  }

  let body;
  try {
    body = await req.json();
  } catch {
    return Response.json({ ok: false, error: "内容不是合法 JSON" }, { status: 400 });
  }

  const charms = Array.isArray(body.charms) ? body.charms : [];
  const gogma = Array.isArray(body.gogma) ? body.gogma : [];
  if (!charms.length && !gogma.length) {
    return Response.json({ ok: false, error: "队列是空的" }, { status: 400 });
  }
  if (charms.length > 60 || gogma.length > 120) {
    return Response.json({ ok: false, error: "一次最多 60 个护石 / 120 把武器" }, { status: 400 });
  }

  const store = getStore("hrft-orders");
  let code = "";
  for (let i = 0; i < 8; i++) {
    code = makeCode();
    const exists = await store.get(code);
    if (!exists) break;
  }
  if (!code) {
    return Response.json({ ok: false, error: "生成失败，请重试" }, { status: 500 });
  }

  await store.setJSON(code, {
    v: 1,
    ts: Date.now(),
    charms,
    gogma,
  });

  return Response.json({ ok: true, code });
};
