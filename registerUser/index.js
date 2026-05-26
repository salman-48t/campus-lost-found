const { listUsers, saveUser } = require("../shared/storage");
const { publicUser } = require("../shared/admin");

module.exports = async function (context, req) {
  try {
    const body = req.body || {};
    const fullName = String(body.fullName || "").trim();
    const studentId = String(body.studentId || "").trim();
    const email = String(body.email || "").trim().toLowerCase();
    const password = String(body.password || "");

    if (!fullName || !studentId || !email || !password) {
      context.res = {
        status: 400,
        body: {
          success: false,
          message: "Full name, student ID, email, and password are required",
        },
      };
      return;
    }

    const users = await listUsers();
    const userExists = users.some(
      (user) =>
        user.studentId === studentId ||
        String(user.email || "").toLowerCase() === email
    );

    if (userExists) {
      context.res = {
        status: 409,
        body: {
          success: false,
          message: "Student ID or email already registered",
        },
      };
      return;
    }

    const user = {
      id: Date.now().toString(),
      fullName,
      studentId,
      email,
      password,
      role: "user",
      createdAt: new Date().toISOString(),
    };

    await saveUser(user);

    context.res = {
      status: 200,
      body: {
        success: true,
        message: "User registered",
        user: publicUser(user),
      },
    };
  } catch (error) {
    context.res = {
      status: 500,
      body: {
        success: false,
        message: error.message,
      },
    };
  }
};
