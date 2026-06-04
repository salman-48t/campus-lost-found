const createVercelHandler = require("./_invoke");
const handler = require("../loginUser");

module.exports = createVercelHandler(handler);
