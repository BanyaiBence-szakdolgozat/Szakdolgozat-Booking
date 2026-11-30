const test = require("node:test");
const assert = require("node:assert");
const { app } = require("../server");

let server;
let base;

test.before(async () => {
  server = app.listen(0);
  await new Promise((resolve) => server.once("listening", resolve));
  base = `http://127.0.0.1:${server.address().port}`;
});

test.after(() => server.close());

const json = (method, path, body, token) =>
  fetch(base + path, {
    method,
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: body ? JSON.stringify(body) : undefined,
  });

test("token nélkül az admin végpontok 401-et adnak", async () => {
  assert.strictEqual((await json("GET", "/api/appointments")).status, 401);
  assert.strictEqual(
    (await json("PUT", "/api/appointments/aaaaaaaaaaaaaaaaaaaaaaaa")).status,
    401,
  );
  assert.strictEqual(
    (await json("DELETE", "/api/appointments/aaaaaaaaaaaaaaaaaaaaaaaa")).status,
    401,
  );
});

test("hibás token is 401-et ad", async () => {
  assert.strictEqual(
    (await json("GET", "/api/appointments", null, "hamis-token")).status,
    401,
  );
});

test("hibás jelszóval a belépéls 401", async () => {
  assert.strictEqual(
    (await json("POST", "/api/login", { password: "rossz" })).status,
    401,
  );
  assert.strictEqual((await json("POST", "/api/login")).status, 401);
});

test("helyes jelszóval tokent kapunk, kijelentkezés után a token érvénytelen", async () => {
  const login = await json("POST", "/api/login", { password: "admin123" });
  assert.strictEqual(login.status, 200);
  const { token } = await login.json();
  assert.ok(token && token.length >= 32);

  assert.strictEqual(
    (await json("POST", "/api/logout", {}, token)).status,
    200,
  );
  assert.strictEqual(
    (await json("GET", "/api/appointments", null, token)).status,
    401,
  );
});

test("a nyilvános foglalás nem kér tokent", async () => {
  const res = await json("POST", "/api/appointments", { name: "" });
  assert.strictEqual(res.status, 400);
});
