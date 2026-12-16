import { login } from "../src/modules/auth/auth.service";

const email = process.argv[2];
const password = process.argv[3];
if (!email || !password) {
  throw new Error("Usage: diag-login <email> <password>");
}

try {
  const result = await login(
    { email, password },
    { actorUserId: null, ipAddress: "127.0.0.1", userAgent: "diag-login" },
  );
  console.log(JSON.stringify({ ok: true, email: result.session.email, roles: result.session.roles }, null, 2));
} catch (err) {
  console.error("LOGIN_FAILED");
  console.error(err);
  process.exitCode = 1;
}
