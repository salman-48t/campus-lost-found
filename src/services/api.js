const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || "";

async function request(path, options = {}) {
  const response = await fetch(
    `${API_BASE_URL}/api/${path}`,
    {
      headers: {
        "Content-Type": "application/json",
        ...(options.headers || {}),
      },
      ...options,
    }
  );

  const data = await response.json();

  if (!response.ok || data.success === false) {
    throw new Error(data.message || data.error || "Request failed");
  }

  return data;
}

export function registerUser(data) {
  return request("registerUser", {
    method: "POST",
    body: JSON.stringify(data),
  });
}

export function loginUser(data) {
  return request("loginUser", {
    method: "POST",
    body: JSON.stringify(data),
  });
}

export function reportItem(data) {
  return request("reportLostItem", {
    method: "POST",
    body: JSON.stringify(data),
  });
}

export function getItems() {
  return request("searchItems");
}

export function deleteItem(id, ownerId, ownerEmail = "") {
  const query = new URLSearchParams({ id, ownerId, ownerEmail });

  return request(`searchItems?${query.toString()}`, {
    method: "DELETE",
  });
}

export function updateItem(id, currentUser, data) {
  return request("searchItems", {
    method: "PUT",
    body: JSON.stringify({
      ...data,
      id,
      ownerId: currentUser.studentId,
      ownerEmail: currentUser.email,
    }),
  });
}

function adminQuery(currentUser, extra = {}) {
  return new URLSearchParams({
    adminStudentId: currentUser.studentId,
    adminEmail: currentUser.email,
    ...extra,
  });
}

export function getAdminData(currentUser) {
  return request(
    `searchItems?mode=admin&${adminQuery(currentUser).toString()}`
  );
}

export function createAdminRecord(currentUser, type, data) {
  return request(`searchItems?mode=admin&${adminQuery(currentUser).toString()}`, {
    method: "POST",
    body: JSON.stringify({
      ...data,
      type,
    }),
  });
}

export function updateAdminRecord(currentUser, type, id, data) {
  return request(`searchItems?mode=admin&${adminQuery(currentUser).toString()}`, {
    method: "PUT",
    body: JSON.stringify({
      ...data,
      id,
      type,
    }),
  });
}

export function deleteAdminRecord(currentUser, type, id) {
  const query = adminQuery(currentUser, { mode: "admin", type, id });

  return request(`searchItems?${query.toString()}`, {
    method: "DELETE",
  });
}

export function getChatMessages(itemId, currentUser) {
  const query = new URLSearchParams({
    itemId,
    userId: currentUser.studentId,
  });

  return request(`chatMessages?${query.toString()}`);
}

export function sendChatMessage(itemId, currentUser, text, receiverId = "") {
  return request("chatMessages", {
    method: "POST",
    body: JSON.stringify({
      itemId,
      userId: currentUser.studentId,
      senderId: currentUser.studentId,
      senderName: currentUser.fullName,
      receiverId,
      text,
    }),
  });
}

export function submitFeedback(data) {
  return request("feedback", {
    method: "POST",
    body: JSON.stringify(data),
  }).catch(() =>
    request("searchItems?mode=feedback", {
      method: "POST",
      body: JSON.stringify({
        ...data,
        mode: "feedback",
      }),
    })
  );
}

export function getFeedback(currentUser) {
  const query = adminQuery(currentUser, { mode: "feedback" });

  return request(`searchItems?${query.toString()}`);
}
