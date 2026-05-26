const parseList = (value) =>
  String(value || "")
    .split(",")
    .map((entry) => entry.trim().toLowerCase())
    .filter(Boolean);

const adminEmails = () => parseList(process.env.ADMIN_EMAILS);
const adminStudentIds = () => parseList(process.env.ADMIN_STUDENT_IDS);
const builtInAdminUsernames = () => [
  "MR. B.B.SHAH",
  "mr.bb48@bk.ru",
  "202212202",
  ...parseList(process.env.ADMIN_USERNAMES),
];
const builtInAdminPassword = process.env.ADMIN_PASSWORD || "Funkaar786@";

const builtInAdminUser = () => ({
  id: "admin",
  fullName: "MR. B.B.SHAH",
  studentId: "202212202",
  email: "mr.bb48@bk.ru",
  role: "admin",
  isAdmin: true,
  createdAt: "",
});

const isBuiltInAdminLogin = (identifier, password) =>
  builtInAdminUsernames().includes(
    String(identifier || "").trim().toLowerCase()
  ) &&
  String(password || "") === builtInAdminPassword;

const isBuiltInAdminIdentity = (user) =>
  String(user?.studentId || "").toLowerCase() === "202212202" &&
  String(user?.email || "").toLowerCase() === "mr.bb48@bk.ru";

const isAdminUser = (user) => {
  if (!user) {
    return false;
  }

  const email = String(user.email || "").toLowerCase();
  const studentId = String(user.studentId || "").toLowerCase();

  return (
    user.role === "admin" ||
    isBuiltInAdminIdentity(user) ||
    adminEmails().includes(email) ||
    adminStudentIds().includes(studentId)
  );
};

const publicUser = (user) => ({
  id: user.id,
  fullName: user.fullName,
  studentId: user.studentId,
  email: user.email,
  role: user.role || "user",
  isAdmin: isAdminUser(user),
  createdAt: user.createdAt,
});

module.exports = {
  builtInAdminUser,
  isBuiltInAdminIdentity,
  isBuiltInAdminLogin,
  isAdminUser,
  publicUser,
};
