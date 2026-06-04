const createVercelHandler = require("./_invoke");
const handler = require("../searchItems");

module.exports = createVercelHandler(handler);
