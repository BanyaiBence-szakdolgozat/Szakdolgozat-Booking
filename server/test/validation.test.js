const test = require("node:test");
const assert = require("node:assert");
const { validateAppointment } = require("../server");

const valid = {
  name: "Teszt Elek",
  email: "teszt.@example.com",
  date: "2026-01-02T12:32",
  service: "Hajvágás",
};

test("érvényes adatot elfogad, a mezőket megtisztítja", () => {
  const { value, error } = validateAppointment({
    ...valid,
    name: "  Teszt Elek  ",
    admin: true,
  });
  assert.strictEqual(error, undefined);
  assert.strictEqual(value.name, "Teszt Elek");
  assert.ok(value.date instanceof Date);
  assert.strictEqual("admin" in value, false);
});

test("hiányzó név esetén hibát ad", () => {
  assert.ok(validateAppointment({ ...valid, name: " " }).error);
});

test("érvénytelen e-mail címet elutasít", () => {
  assert.ok(validateAppointment({ ...valid, email: "nem e-mail" }).error);
});

test("érvénytelen dátumot elutasít", () => {
  assert.ok(validateAppointment({ ...valid, date: "holnap" }).error);
  assert.ok(validateAppointment({ ...valid, date: undefined }).error);
});

test("ismeretlen szolgáltatást elutasít", () => {
  assert.ok(validateAppointment({ ...valid, service: "Pedikűr" }).error);
});

test("üres kérés törzsnél sem dob kivételt", () => {
  assert.ok(validateAppointment(undefined).error);
});
