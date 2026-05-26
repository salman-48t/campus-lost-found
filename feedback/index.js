const {
  listFeedback,
  saveFeedback,
} = require("../shared/storage");
const { isAdminUser } = require("../shared/admin");

module.exports = async function (context, req) {
  try {
    if (req.method === "GET") {
      const adminStudentId = req.query.adminStudentId || "";
      const adminEmail = req.query.adminEmail || "";

      if (
        !isAdminUser({
          studentId: adminStudentId,
          email: adminEmail,
          role:
            adminStudentId === "202212202" &&
            adminEmail === "mr.bb48@bk.ru"
              ? "admin"
              : "user",
        })
      ) {
        context.res = {
          status: 403,
          body: {
            success: false,
            message: "Admin access required",
          },
        };
        return;
      }

      context.res = {
        status: 200,
        body: {
          success: true,
          feedback: await listFeedback(),
        },
      };
      return;
    }

    const body = req.body || {};
    const feedback = {
      id: Date.now().toString(),
      type: body.type || "Suggestion",
      name: String(body.name || "").trim(),
      email: String(body.email || "").trim().toLowerCase(),
      message: String(body.message || "").trim(),
      status: "open",
      createdAt: new Date().toISOString(),
    };

    if (!feedback.message) {
      context.res = {
        status: 400,
        body: {
          success: false,
          message: "Message is required",
        },
      };
      return;
    }

    await saveFeedback(feedback);

    context.res = {
      status: 200,
      body: {
        success: true,
        feedback,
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
