const mysql = require("mysql2/promise");
(async () => {
  try {
    const c = await mysql.createConnection({
      host: "localhost",
      user: "root",
      password: "",
    });
    const [rows] = await c.query("SHOW DATABASES LIKE 'medibill'");
    console.log("DB exists:", rows.length > 0);
    if (rows.length > 0) {
      const [users] = await c.query(
        "SELECT id, email, LEFT(password_hash, 30) as ph FROM medibill.users LIMIT 5",
      );
      console.log("Users:", JSON.stringify(users, null, 2));
    } else {
      console.log(
        "Database medibill does NOT exist. You need to run schema.sql and seed.sql first.",
      );
    }
    await c.end();
  } catch (e) {
    console.log("Error:", e.message);
  }
})();
