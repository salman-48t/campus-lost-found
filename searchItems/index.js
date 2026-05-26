const {
    canManageItem,
    deleteItem,
    listItems,
    listUsers,
    listFeedback,
    removeItem,
    saveFeedback,
    updateItem
} = require("../shared/storage");
const { isAdminUser } = require("../shared/admin");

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
