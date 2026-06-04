const createVercelHandler = require("./_invoke");
const handler = require("../registerUser");

module.exports = createVercelHandler(handler);
