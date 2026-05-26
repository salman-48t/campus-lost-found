const {
  getConversationId,
  listItems,
  listMessages,
  saveMessage,
} = require("../shared/storage");

module.exports = async function (context, req) {
  try {
    const body = req.body || {};
    const itemId = String(req.query.itemId || body.itemId || "").trim();
    const userId = String(req.query.userId || body.userId || "").trim();

    if (!itemId || !userId) {
      context.res = {
        status: 400,
        body: {
          success: false,
          message: "Item and user are required",
        },
      };
      return;
    }

    const item = (await listItems()).find(
      (currentItem) => currentItem.id === itemId
    );

    if (!item || item.ownerId === "guest") {
      context.res = {
        status: 403,
        body: {
          success: false,
          message: "Chat is only available when both people are registered users",
        },
      };
      return;
    }

    if (req.method === "GET") {
      context.res = {
        status: 200,
        body: {
          success: true,
          messages: await listMessages(itemId, userId),
        },
      };
      return;
    }

    const senderId = String(body.senderId || "").trim();
    const senderName = String(body.senderName || "").trim();
    const receiverId = senderId === item.ownerId
      ? String(body.receiverId || "").trim()
      : item.ownerId;
    const text = String(body.text || "").trim();

    if (!senderId || !receiverId || !text) {
      context.res = {
        status: 400,
        body: {
          success: false,
          message: "Sender, receiver, and message are required",
        },
      };
      return;
    }

    const message = {
      id: Date.now().toString(),
      itemId,
      conversationId: getConversationId(itemId, item.ownerId, receiverId),
      senderId,
      senderName,
      receiverId,
      text,
      createdAt: new Date().toISOString(),
    };

    await saveMessage(message);

    context.res = {
      status: 200,
      body: {
        success: true,
        messages: await listMessages(itemId, senderId),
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
