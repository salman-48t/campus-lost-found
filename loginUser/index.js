const { listUsers } = require("../shared/storage");
const {
  builtInAdminUser,
  isBuiltInAdminLogin,
  publicUser,
} = require("../shared/admin");

module.exports = async function (context, req) {
  try {
    const body = req.body || {};
    const identifier = String(body.identifier || body.studentId || "").trim();
    const password = String(body.password || "");

    if (!identifier || !password) {
      context.res = {
        status: 400,
        body: {
          success: false,
          message: "Student ID/email and password are required",
        },
      };
      return;
    }

    if (isBuiltInAdminLogin(identifier, password)) {
      context.res = {
        status: 200,
        body: {
          success: true,
          message: "Admin login successful",
          user: builtInAdminUser(),
        },
      };
      return;
    }

    const users = await listUsers();

    const normalizedIdentifier = identifier.toLowerCase();
    const matchedUser = users.find(
      (user) =>
        (user.studentId === identifier ||
          String(user.email || "").toLowerCase() === normalizedIdentifier) &&
        user.password === password
    );

    if (!matchedUser) {
      context.res = {
        status: 401,
        body: {
          success: false,
          message: "Invalid Student ID/email or password",
        },
      };
      return;
    }

    context.res = {
      status: 200,
      body: {
        success: true,
        message: "Login successful",
        user: publicUser(matchedUser),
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
