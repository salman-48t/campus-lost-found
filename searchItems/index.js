const {
    canManageItem,
    deleteItem,
    listItems,
    listUsers,
    listFeedback,
    removeItem,
    saveFeedback,
    saveItem,
    saveUser,
    updateUser,
    deleteUser,
    updateItem
} = require("../shared/storage");
const { isAdminUser, publicUser } = require("../shared/admin");

const getAdminUser = async (req) => {
    const adminStudentId = String(
        req.query.adminStudentId || (req.body && req.body.adminStudentId) || ""
    ).trim();
    const adminEmail = String(
        req.query.adminEmail || (req.body && req.body.adminEmail) || ""
    ).trim().toLowerCase();

    if (adminStudentId === "202212202" && adminEmail === "mr.bb48@bk.ru") {
        return {
            studentId: adminStudentId,
            email: adminEmail,
            role: "admin"
        };
    }

    const users = await listUsers();

    return users.find(
        (user) =>
            (adminStudentId && user.studentId === adminStudentId) ||
            (adminEmail && String(user.email || "").toLowerCase() === adminEmail)
    );
};

const itemUpdatesFromBody = (body) => {
    const allowedFields = [
        "name",
        "location",
        "description",
        "email",
        "date",
        "image",
        "images",
        "locationGuide",
        "locationImages",
        "ownerId",
        "ownerName",
        "visible"
    ];
    const updates = {};

    allowedFields.forEach((field) => {
        if (body[field] !== undefined) {
            updates[field] = body[field];
        }
    });

    return updates;
};

module.exports = async function (context, req) {
    try {
        let items = await listItems();
        const adminUser = await getAdminUser(req);
        const isAdmin = isAdminUser(adminUser);

        if (req.method === "GET" && req.query.mode === "feedback") {
            if (!isAdmin) {
                context.res = {
                    status: 403,
                    body: {
                        success: false,
                        message: "Admin access required"
                    }
                };
                return;
            }

            context.res = {
                status: 200,
                body: {
                    success: true,
                    feedback: await listFeedback()
                }
            };
            return;
        }

        if (req.method === "GET" && req.query.mode === "admin") {
            if (!isAdmin) {
                context.res = {
                    status: 403,
                    body: {
                        success: false,
                        message: "Admin access required"
                    }
                };
                return;
            }

            const users = await listUsers();

            context.res = {
                status: 200,
                body: {
                    success: true,
                    users: users.map(publicUser),
                    items,
                    feedback: await listFeedback()
                }
            };
            return;
        }

        if (req.method === "POST" && req.query.mode === "admin") {
            if (!isAdmin) {
                context.res = {
                    status: 403,
                    body: {
                        success: false,
                        message: "Admin access required"
                    }
                };
                return;
            }

            const body = req.body || {};

            if (body.type === "user") {
                const user = {
                    id: Date.now().toString(),
                    fullName: String(body.fullName || "").trim(),
                    studentId: String(body.studentId || "").trim(),
                    email: String(body.email || "").trim().toLowerCase(),
                    password: String(body.password || ""),
                    role: body.role === "admin" ? "admin" : "user",
                    createdAt: new Date().toISOString()
                };

                if (!user.fullName || !user.studentId || !user.email || !user.password) {
                    context.res = {
                        status: 400,
                        body: {
                            success: false,
                            message: "Full name, student ID, email, and password are required"
                        }
                    };
                    return;
                }

                await saveUser(user);
            }

            if (body.type === "item") {
                await saveItem({
                    id: Date.now().toString(),
                    name: String(body.name || body.itemName || "").trim(),
                    location: String(body.location || "").trim(),
                    description: String(body.description || "").trim(),
                    email: String(body.email || "").trim().toLowerCase(),
                    date:
                        String(body.date || "").trim() ||
                        new Date().toISOString().slice(0, 10),
                    image: String(body.image || "").trim(),
                    ownerId: String(body.ownerId || "admin").trim(),
                    ownerName: String(body.ownerName || "Admin").trim(),
                    visible: body.visible !== false,
                    createdAt: new Date().toISOString()
                });
            }

            const users = await listUsers();

            context.res = {
                status: 200,
                body: {
                    success: true,
                    users: users.map(publicUser),
                    items: await listItems(),
                    feedback: await listFeedback()
                }
            };
            return;
        }

        if (req.method === "POST" && (req.query.mode === "feedback" || req.body?.mode === "feedback")) {
            const body = req.body || {};
            const feedback = {
                id: Date.now().toString(),
                type: body.type || "Suggestion",
                name: String(body.name || "").trim(),
                email: String(body.email || "").trim().toLowerCase(),
                message: String(body.message || "").trim(),
                status: "open",
                createdAt: new Date().toISOString()
            };

            if (!feedback.message) {
                context.res = {
                    status: 400,
                    body: {
                        success: false,
                        message: "Message is required"
                    }
                };
                return;
            }

            await saveFeedback(feedback);

            context.res = {
                status: 200,
                body: {
                    success: true,
                    feedback
                }
            };
            return;
        }

        if (req.method === "PUT") {
            if (isAdmin && req.query.mode === "admin") {
                const body = req.body || {};

                if (body.type === "user") {
                    const updates = {};

                    if (body.fullName !== undefined) {
                        updates.fullName = String(body.fullName).trim();
                    }

                    if (body.studentId !== undefined) {
                        updates.studentId = String(body.studentId).trim();
                    }

                    if (body.email !== undefined) {
                        updates.email = String(body.email).trim().toLowerCase();
                    }

                    if (body.password) {
                        updates.password = String(body.password);
                    }

                    if (body.role !== undefined) {
                        updates.role = body.role === "admin" ? "admin" : "user";
                    }

                    await updateUser(body.id, updates);
                }

                if (body.type === "item") {
                    await updateItem(body.id, itemUpdatesFromBody(body));
                }

                const users = await listUsers();

                context.res = {
                    status: 200,
                    body: {
                        success: true,
                        users: users.map(publicUser),
                        items: await listItems(),
                        feedback: await listFeedback()
                    }
                };
                return;
            }

            if (!isAdmin) {
                const body = req.body || {};
                const id = body.id || req.query.id;
                const ownerId = body.ownerId || req.query.ownerId;
                const ownerEmail = body.ownerEmail || req.query.ownerEmail;
                const item = items.find((currentItem) => currentItem.id === id);

                if (!item) {
                    context.res = {
                        status: 404,
                        body: {
                            success: false,
                            message: "Item not found"
                        }
                    };
                    return;
                }

                if (!canManageItem(item, ownerId, ownerEmail)) {
                    context.res = {
                        status: 403,
                        body: {
                            success: false,
                            message: "You can only edit your own reports"
                        }
                    };
                    return;
                }

                await updateItem(id, itemUpdatesFromBody(body));

                context.res = {
                    status: 200,
                    body: {
                        success: true,
                        items: await listItems()
                    }
                };
                return;
            }

            const body = req.body || {};
            const id = body.id || req.query.id;

            if (!id) {
                context.res = {
                    status: 400,
                    body: {
                        success: false,
                        message: "Item ID is required"
                    }
                };
                return;
            }

            await updateItem(id, itemUpdatesFromBody(body));

            context.res = {
                status: 200,
                body: {
                    success: true,
                    items: await listItems()
                }
            };
            return;
        }

        if (req.method === "DELETE") {
            if (isAdmin && req.query.mode === "admin") {
                const id = req.query.id || (req.body && req.body.id);
                const type = req.query.type || (req.body && req.body.type);

                if (type === "user") {
                    await deleteUser(id);
                }

                if (type === "item") {
                    await removeItem(id);
                }

                const users = await listUsers();

                context.res = {
                    status: 200,
                    body: {
                        success: true,
                        users: users.map(publicUser),
                        items: await listItems(),
                        feedback: await listFeedback()
                    }
                };
                return;
            }

            const id = req.query.id || (req.body && req.body.id);
            const ownerId = req.query.ownerId || (req.body && req.body.ownerId);
            const ownerEmail = req.query.ownerEmail || (req.body && req.body.ownerEmail);

            if (!id || (!ownerId && !ownerEmail)) {
                context.res = {
                    status: 400,
                    body: {
                        success: false,
                        message: "Item ID and owner information are required"
                    }
                };
                return;
            }

            if (isAdmin) {
                await removeItem(id);

                context.res = {
                    status: 200,
                    body: {
                        success: true,
                        items: await listItems()
                    }
                };
                return;
            }

            const result = await deleteItem(id, ownerId, ownerEmail);

            if (result.status === "not-found") {
                context.res = {
                    status: 404,
                    body: {
                        success: false,
                        message: "Item not found"
                    }
                };
                return;
            }

            if (result.status === "forbidden") {
                context.res = {
                    status: 403,
                    body: {
                        success: false,
                        message: "You can only delete your own reports"
                    }
                };
                return;
            }

            context.res = {
                status: 200,
                body: {
                    success: true,
                    items: result.items
                }
            };
            return;
        }

        context.res = {
            status: 200,
            body: {
                success: true,
                items: isAdmin
                    ? items
                    : items.filter((item) => item.visible !== false)
            }
        };

    } catch (error) {

        context.res = {
            status: 500,
            body: {
                success: false,
                message:
                    error.message
            }
        };
    }
};
