const createVercelHandler = require("./_invoke");
const handler = require("../reportLostItem");

module.exports = createVercelHandler(handler);
