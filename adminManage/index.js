const {
  deleteUser,
  listItems,
  listUsers,
  removeItem,
  saveItem,
  saveUser,
  updateItem,
  updateUser,
} = require("../shared/storage");
const {
  builtInAdminUser,
  isBuiltInAdminIdentity,
  isAdminUser,
  publicUser,
} = require("../shared/admin");

const findAdmin = async (req) => {
  const body = req.body || {};
  const adminStudentId = String(
    req.query.adminStudentId || body.adminStudentId || ""
  ).trim();
  const adminEmail = String(
    req.query.adminEmail || body.adminEmail || ""
  ).trim().toLowerCase();
  const users = await listUsers();

  const requestUser = {
    studentId: adminStudentId,
    email: adminEmail,
  };

  if (isBuiltInAdminIdentity(requestUser)) {
    return builtInAdminUser();
  }

  return users.find(
    (user) =>
      (adminStudentId && user.studentId === adminStudentId) ||
      (adminEmail && String(user.email || "").toLowerCase() === adminEmail)
  );
};

const requireAdmin = async (context, req) => {
  const adminUser = await findAdmin(req);

  if (!isAdminUser(adminUser)) {
    context.res = {
      status: 403,
      body: {
        success: false,
        message: "Admin access required",
      },
    };
    return null;
  }

  return adminUser;
};

const readPayload = (req) => req.body || {};

const sanitizeUserUpdates = (updates) => {
  const nextUpdates = {};

  if (updates.fullName !== undefined) {
    nextUpdates.fullName = String(updates.fullName).trim();
  }

  if (updates.studentId !== undefined) {
    nextUpdates.studentId = String(updates.studentId).trim();
  }

  if (updates.email !== undefined) {
    nextUpdates.email = String(updates.email).trim().toLowerCase();
  }

  if (updates.password) {
    nextUpdates.password = String(updates.password);
  }

  if (updates.role !== undefined) {
    nextUpdates.role = updates.role === "admin" ? "admin" : "user";
  }

  return nextUpdates;
};

const sanitizeItemUpdates = (updates) => {
  const nextUpdates = {};

  [
    "name",
    "location",
    "description",
    "email",
    "date",
    "image",
    "ownerId",
    "ownerName",
  ].forEach((field) => {
    if (updates[field] !== undefined) {
      nextUpdates[field] = String(updates[field]).trim();
    }
  });

  if (updates.itemName !== undefined) {
    nextUpdates.name = String(updates.itemName).trim();
  }

  if (updates.visible !== undefined) {
    nextUpdates.visible =
      updates.visible === true || updates.visible === "true";
  }

  return nextUpdates;
};

module.exports = async function (context, req) {
  try {
    const adminUser = await requireAdmin(context, req);

    if (!adminUser) {
      return;
    }

    if (req.method === "GET") {
      const users = await listUsers();
      const items = await listItems();

      context.res = {
        status: 200,
        body: {
          success: true,
          users: users.map(publicUser),
          items,
        },
      };
      return;
    }

    const payload = readPayload(req);
    const type = payload.type || req.query.type;

    if (req.method === "POST") {
      if (type === "user") {
        const user = {
          id: Date.now().toString(),
          fullName: String(payload.fullName || "").trim(),
          studentId: String(payload.studentId || "").trim(),
          email: String(payload.email || "").trim().toLowerCase(),
          password: String(payload.password || ""),
          role: payload.role === "admin" ? "admin" : "user",
          createdAt: new Date().toISOString(),
        };

        if (!user.fullName || !user.studentId || !user.email || !user.password) {
          context.res = {
            status: 400,
            body: {
              success: false,
              message: "Full name, student ID, email, and password are required",
            },
          };
          return;
        }

        await saveUser(user);
      }

      if (type === "item") {
        await saveItem({
          id: Date.now().toString(),
          name: String(payload.name || payload.itemName || "").trim(),
          location: String(payload.location || "").trim(),
          description: String(payload.description || "").trim(),
          email: String(payload.email || "").trim().toLowerCase(),
          date:
            String(payload.date || "").trim() ||
            new Date().toISOString().slice(0, 10),
          image: String(payload.image || "").trim(),
          ownerId: String(payload.ownerId || "admin").trim(),
          ownerName: String(payload.ownerName || "Admin").trim(),
          visible: payload.visible !== false,
          createdAt: new Date().toISOString(),
        });
      }
    }

    if (req.method === "PUT") {
      const id = payload.id || req.query.id;

      if (!id) {
        context.res = {
          status: 400,
          body: {
            success: false,
            message: "ID is required",
          },
        };
        return;
      }

      if (type === "user") {
        await updateUser(id, sanitizeUserUpdates(payload));
      }

      if (type === "item") {
        await updateItem(id, sanitizeItemUpdates(payload));
      }
    }

    if (req.method === "DELETE") {
      const id = req.query.id || payload.id;
      const deleteType = req.query.type || type;

      if (deleteType === "user") {
        await deleteUser(id);
      }

      if (deleteType === "item") {
        await removeItem(id);
      }
    }

    const users = await listUsers();
    const items = await listItems();

    context.res = {
      status: 200,
      body: {
        success: true,
        users: users.map(publicUser),
        items,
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
