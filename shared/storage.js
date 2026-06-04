const fs = require("fs");
const path = require("path");
const {
  BlobSASPermissions,
  BlobServiceClient,
  generateBlobSASQueryParameters,
  StorageSharedKeyCredential,
} = require("@azure/storage-blob");
const { TableClient } = require("@azure/data-tables");

const usersTableName = "Users";
const itemsTableName = "LostItems";
const messagesTableName = "ChatMessages";
const feedbackTableName = "Feedback";
const imagesContainerName = "lost-found-images";

const getConnectionString = () =>
  process.env.AZURE_STORAGE_CONNECTION_STRING ||
  process.env.STORAGE_CONNECTION_STRING ||
  process.env.AzureWebJobsStorage;

const hasUsableConnectionString = () => {
  const connectionString = getConnectionString();

  return (
    connectionString &&
    !connectionString.includes("YOUR_CONNECTION_STRING") &&
    connectionString.includes("AccountName=")
  );
};

const createTableClient = (tableName) => {
  const connectionString = getConnectionString();

  return TableClient.fromConnectionString(connectionString, tableName);
};

const ensureTable = async (tableName) => {
  const client = createTableClient(tableName);

  await client.createTable().catch((error) => {
    if (error.statusCode !== 409) {
      throw error;
    }
  });

  return client;
};

const createBlobServiceClient = () =>
  BlobServiceClient.fromConnectionString(getConnectionString());

const getConnectionValue = (key) => {
  const connectionString = getConnectionString();
  const match = connectionString.match(new RegExp(`${key}=([^;]+)`));

  return match ? match[1] : "";
};

const isDataImage = (value) =>
  typeof value === "string" && value.startsWith("data:image/");

const createBlobReadUrl = (blobName) => {
  const accountName = getConnectionValue("AccountName");
  const accountKey = getConnectionValue("AccountKey");

  if (!accountName || !accountKey) {
    return "";
  }

  const credential = new StorageSharedKeyCredential(accountName, accountKey);
  const expiresOn = new Date();

  expiresOn.setFullYear(expiresOn.getFullYear() + 10);

  const sasToken = generateBlobSASQueryParameters(
    {
      containerName: imagesContainerName,
      blobName,
      permissions: BlobSASPermissions.parse("r"),
      expiresOn,
    },
    credential
  ).toString();

  return `https://${accountName}.blob.core.windows.net/${imagesContainerName}/${blobName}?${sasToken}`;
};

const uploadImage = async (id, image) => {
  if (!isDataImage(image) || !hasUsableConnectionString()) {
    return image || "";
  }

  const match = image.match(/^data:(image\/[a-zA-Z0-9.+-]+);base64,(.+)$/);

  if (!match) {
    return "";
  }

  const contentType = match[1];
  const extension = contentType.split("/")[1].replace("jpeg", "jpg");
  const imageBuffer = Buffer.from(match[2], "base64");
  const blobServiceClient = createBlobServiceClient();
  const containerClient =
    blobServiceClient.getContainerClient(imagesContainerName);

  await containerClient.createIfNotExists();

  const blobName = `${id}-${Date.now()}.${extension}`;
  const blockBlobClient = containerClient.getBlockBlobClient(blobName);

  await blockBlobClient.uploadData(imageBuffer, {
    blobHTTPHeaders: {
      blobContentType: contentType,
    },
  });

  return createBlobReadUrl(blobName) || blockBlobClient.url;
};

const uploadImages = async (id, images = []) => {
  const imageList = Array.isArray(images) ? images : [images];

  return Promise.all(
    imageList
      .filter(Boolean)
      .map((image, index) => uploadImage(`${id}-${index}`, image))
  );
};

const prepareItemForStorage = async (item) => {
  const itemImages = await uploadImages(
    item.id,
    item.images?.length ? item.images : [item.image].filter(Boolean)
  );
  const locationImages = await uploadImages(
    `${item.id}-location`,
    item.locationImages || []
  );

  return {
    ...item,
    image: itemImages[0] || item.image || "",
    images: itemImages,
    locationImages,
  };
};

const serializeItemFields = (item) => ({
  ...item,
  ...(item.images !== undefined
    ? { images: JSON.stringify(item.images || []) }
    : {}),
  ...(item.locationImages !== undefined
    ? { locationImages: JSON.stringify(item.locationImages || []) }
    : {}),
});

const getJsonFilePath = (fileName) => {
  const dataFolder = path.join(__dirname, "..", "data");

  if (!fs.existsSync(dataFolder)) {
    fs.mkdirSync(dataFolder, { recursive: true });
  }

  const filePath = path.join(dataFolder, fileName);

  if (!fs.existsSync(filePath)) {
    fs.writeFileSync(filePath, "[]");
  }

  return filePath;
};

const readJson = (fileName) => {
  const filePath = getJsonFilePath(fileName);
  const fileBuffer = fs.readFileSync(filePath);
  let fileData = fileBuffer.toString("utf8");

  if (fileData.includes("\u0000")) {
    fileData = fileBuffer.toString("utf16le").replace(/^\uFEFF/, "");
  }

  return fileData.trim() ? JSON.parse(fileData) : [];
};

const writeJson = (fileName, rows) => {
  fs.writeFileSync(
    getJsonFilePath(fileName),
    JSON.stringify(rows, null, 2)
  );
};

const normalizeUser = (user) => ({
  id: user.rowKey || user.id,
  fullName: user.fullName,
  studentId: user.studentId,
  email: user.email,
  password: user.password,
  role: user.role || "user",
  createdAt: user.createdAt,
});

const parseJsonField = (value, fallback) => {
  if (Array.isArray(value)) {
    return value;
  }

  if (!value) {
    return fallback;
  }

  try {
    return JSON.parse(value);
  } catch {
    return fallback;
  }
};

const normalizeItem = (item) => ({
  id: item.rowKey || item.id,
  name: item.name,
  location: item.location,
  description: item.description,
  email: item.email,
  date: item.date,
  image: item.image,
  images: parseJsonField(item.images, item.image ? [item.image] : []),
  locationGuide: item.locationGuide || "",
  locationImages: parseJsonField(item.locationImages, []),
  ownerId: item.ownerId,
  ownerName: item.ownerName,
  visible: item.visible !== false && item.visible !== "false",
  createdAt: item.createdAt,
});

const normalizeMessage = (message) => ({
  id: message.rowKey || message.id,
  itemId: message.itemId,
  conversationId: message.conversationId,
  senderId: message.senderId,
  senderName: message.senderName,
  receiverId: message.receiverId,
  text: message.text,
  createdAt: message.createdAt,
});

const normalizeFeedback = (feedback) => ({
  id: feedback.rowKey || feedback.id,
  type: feedback.type || "Suggestion",
  name: feedback.name || "",
  email: feedback.email || "",
  message: feedback.message || "",
  status: feedback.status || "open",
  createdAt: feedback.createdAt,
});

const listUsers = async () => {
  if (!hasUsableConnectionString()) {
    return readJson("users.json").map(normalizeUser);
  }

  const client = await ensureTable(usersTableName);
  const users = [];

  for await (const user of client.listEntities({
    queryOptions: { filter: "PartitionKey eq 'USER'" },
  })) {
    users.push(normalizeUser(user));
  }

  return users;
};

const saveUser = async (user) => {
  if (!hasUsableConnectionString()) {
    const users = readJson("users.json");

    users.push(user);
    writeJson("users.json", users);
    return user;
  }

  const client = await ensureTable(usersTableName);

  await client.createEntity({
    partitionKey: "USER",
    rowKey: user.id,
    ...user,
  });

  return user;
};

const updateUser = async (id, updates) => {
  if (!hasUsableConnectionString()) {
    const users = readJson("users.json");
    const index = users.findIndex((user) => String(user.id) === String(id));

    if (index === -1) {
      return null;
    }

    users[index] = {
      ...users[index],
      ...updates,
      id: users[index].id,
    };

    writeJson("users.json", users);
    return normalizeUser(users[index]);
  }

  const client = await ensureTable(usersTableName);
  const existingUser = await client.getEntity("USER", id).catch((error) => {
    if (error.statusCode === 404) {
      return null;
    }

    throw error;
  });

  if (!existingUser) {
    return null;
  }

  const updatedUser = {
    ...existingUser,
    ...updates,
    partitionKey: "USER",
    rowKey: id,
  };

  await client.updateEntity(updatedUser, "Merge");
  return normalizeUser(updatedUser);
};

const deleteUser = async (id) => {
  if (!hasUsableConnectionString()) {
    const users = readJson("users.json");
    const updatedUsers = users.filter((user) => String(user.id) !== String(id));

    if (users.length === updatedUsers.length) {
      return false;
    }

    writeJson("users.json", updatedUsers);
    return true;
  }

  const client = await ensureTable(usersTableName);

  await client.deleteEntity("USER", id).catch((error) => {
    if (error.statusCode !== 404) {
      throw error;
    }
  });

  return true;
};

const listItems = async () => {
  if (!hasUsableConnectionString()) {
    return readJson("items.json").map(normalizeItem);
  }

  const client = await ensureTable(itemsTableName);
  const items = [];

  for await (const item of client.listEntities({
    queryOptions: { filter: "PartitionKey eq 'ITEM'" },
  })) {
    items.push(normalizeItem(item));
  }

  return items.sort((a, b) =>
    String(b.createdAt || "").localeCompare(String(a.createdAt || ""))
  );
};

const saveItem = async (item) => {
  const itemToSave = await prepareItemForStorage(item);

  if (!hasUsableConnectionString()) {
    const items = readJson("items.json");

    items.push(itemToSave);
    writeJson("items.json", items);
    return itemToSave;
  }

  const client = await ensureTable(itemsTableName);

  await client.createEntity({
    partitionKey: "ITEM",
    rowKey: itemToSave.id,
    ...serializeItemFields(itemToSave),
  });

  return itemToSave;
};

const updateItem = async (id, updates) => {
  const updatesToSave =
    isDataImage(updates.image) || updates.images || updates.locationImages
      ? await prepareItemForStorage({ id, ...updates })
      : updates;

  if (!hasUsableConnectionString()) {
    const items = readJson("items.json");
    const index = items.findIndex((item) => String(item.id) === String(id));

    if (index === -1) {
      return null;
    }

    items[index] = {
      ...items[index],
      ...updatesToSave,
      id: items[index].id,
    };

    writeJson("items.json", items);
    return normalizeItem(items[index]);
  }

  const client = await ensureTable(itemsTableName);
  const existingItem = await client.getEntity("ITEM", id).catch((error) => {
    if (error.statusCode === 404) {
      return null;
    }

    throw error;
  });

  if (!existingItem) {
    return null;
  }

  const updatedItem = {
    ...existingItem,
    ...serializeItemFields(updatesToSave),
    partitionKey: "ITEM",
    rowKey: id,
  };

  await client.updateEntity(updatedItem, "Merge");
  return normalizeItem(updatedItem);
};

const removeItem = async (id) => {
  if (!hasUsableConnectionString()) {
    const items = readJson("items.json");
    const updatedItems = items.filter((item) => String(item.id) !== String(id));

    if (items.length === updatedItems.length) {
      return false;
    }

    writeJson("items.json", updatedItems);
    return true;
  }

  const client = await ensureTable(itemsTableName);

  await client.deleteEntity("ITEM", id).catch((error) => {
    if (error.statusCode !== 404) {
      throw error;
    }
  });

  return true;
};

const canManageItem = (item, ownerId, ownerEmail) => {
  const normalizedOwnerEmail = String(ownerEmail || "").toLowerCase();

  return (
    item.ownerId === ownerId ||
    (normalizedOwnerEmail &&
      String(item.email || "").toLowerCase() === normalizedOwnerEmail)
  );
};

const deleteItem = async (id, ownerId, ownerEmail) => {
  if (!hasUsableConnectionString()) {
    const items = readJson("items.json");
    const item = items.find((currentItem) => currentItem.id === id);

    if (!item) {
      return { status: "not-found", items };
    }

    if (!canManageItem(item, ownerId, ownerEmail)) {
      return { status: "forbidden", items };
    }

    const updatedItems = items.filter((currentItem) => currentItem.id !== id);
    writeJson("items.json", updatedItems);

    return { status: "deleted", items: updatedItems };
  }

  const client = await ensureTable(itemsTableName);
  const item = await client.getEntity("ITEM", id).catch((error) => {
    if (error.statusCode === 404) {
      return null;
    }

    throw error;
  });

  if (!item) {
    return { status: "not-found", items: await listItems() };
  }

  if (!canManageItem(item, ownerId, ownerEmail)) {
    return { status: "forbidden", items: await listItems() };
  }

  await client.deleteEntity("ITEM", id);

  return { status: "deleted", items: await listItems() };
};

const getConversationId = (itemId, reporterId, searcherId) =>
  [itemId, reporterId, searcherId].map((part) => String(part || "")).join("__");

const listMessages = async (itemId, userId) => {
  if (!hasUsableConnectionString()) {
    return readJson("messages.json")
      .map(normalizeMessage)
      .filter(
        (message) =>
          message.itemId === itemId &&
          (message.senderId === userId || message.receiverId === userId)
      );
  }

  const client = await ensureTable(messagesTableName);
  const messages = [];

  for await (const message of client.listEntities({
    queryOptions: { filter: `PartitionKey eq '${itemId}'` },
  })) {
    const normalizedMessage = normalizeMessage(message);

    if (
      normalizedMessage.senderId === userId ||
      normalizedMessage.receiverId === userId
    ) {
      messages.push(normalizedMessage);
    }
  }

  return messages.sort((a, b) =>
    String(a.createdAt || "").localeCompare(String(b.createdAt || ""))
  );
};

const saveMessage = async (message) => {
  if (!hasUsableConnectionString()) {
    const messages = readJson("messages.json");

    messages.push(message);
    writeJson("messages.json", messages);
    return message;
  }

  const client = await ensureTable(messagesTableName);

  await client.createEntity({
    partitionKey: message.itemId,
    rowKey: message.id,
    ...message,
  });

  return message;
};

const listFeedback = async () => {
  if (!hasUsableConnectionString()) {
    return readJson("feedback.json").map(normalizeFeedback);
  }

  const client = await ensureTable(feedbackTableName);
  const feedback = [];

  for await (const entry of client.listEntities({
    queryOptions: { filter: "PartitionKey eq 'FEEDBACK'" },
  })) {
    feedback.push(normalizeFeedback(entry));
  }

  return feedback.sort((a, b) =>
    String(b.createdAt || "").localeCompare(String(a.createdAt || ""))
  );
};

const saveFeedback = async (feedback) => {
  if (!hasUsableConnectionString()) {
    const feedbackItems = readJson("feedback.json");

    feedbackItems.push(feedback);
    writeJson("feedback.json", feedbackItems);
    return feedback;
  }

  const client = await ensureTable(feedbackTableName);

  await client.createEntity({
    partitionKey: "FEEDBACK",
    rowKey: feedback.id,
    ...feedback,
  });

  return feedback;
};

module.exports = {
  listUsers,
  saveUser,
  updateUser,
  deleteUser,
  listItems,
  saveItem,
  updateItem,
  removeItem,
  canManageItem,
  deleteItem,
  getConversationId,
  listMessages,
  saveMessage,
  listFeedback,
  saveFeedback,
};
