const createVercelHandler = require("./_invoke");
const handler = require("../feedback");

module.exports = createVercelHandler(handler);
