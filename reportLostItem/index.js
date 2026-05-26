const { saveItem } = require("../shared/storage");

module.exports = async function (context, req) {
    try {
        const body = req.body || {};
        const email = String(body.email || body.ownerEmail || "").trim().toLowerCase();

        const item = {
            id: Date.now().toString(),
            name: body.itemName || "",
            location: body.location || "",
            description: body.description || "",
            email,
            date: body.date || new Date().toISOString().slice(0, 10),
            image: body.image || "",
            images: Array.isArray(body.images)
                ? body.images
                : [body.image].filter(Boolean),
            locationGuide: body.locationGuide || "",
            locationImages: Array.isArray(body.locationImages)
                ? body.locationImages
                : [],
            ownerId: body.ownerId || null,
            ownerName: body.ownerName || "",
            visible: body.visible !== false,
            createdAt: new Date().toISOString()
        };

        await saveItem(item);

        context.res = {
            status: 200,
            body: {
                success: true,
                message: "Lost item reported successfully",
                item
            }
        };

    } catch (error) {
        context.res = {
            status: 500,
            body: {
                success: false,
                error: error.message
            }
        };
    }
};
