async function readBody(req) {
  if (req.body && typeof req.body === "object") {
    return req.body;
  }

  if (typeof req.body === "string" && req.body.trim()) {
    return JSON.parse(req.body);
  }

  return new Promise((resolve, reject) => {
    let body = "";

    req.on("data", (chunk) => {
      body += chunk;
    });

    req.on("end", () => {
      if (!body.trim()) {
        resolve({});
        return;
      }

      try {
        resolve(JSON.parse(body));
      } catch (error) {
        reject(error);
      }
    });
  });
}

module.exports = function createVercelHandler(azureHandler) {
  return async function vercelHandler(req, res) {
    const context = {
      log: console.log,
      res: null,
    };

    try {
      const body = await readBody(req);
      const result = await azureHandler(context, {
        method: req.method,
        query: req.query || {},
        body,
      });
      const response = context.res || result || {
        status: 204,
        body: "",
      };

      res.status(response.status || 200).json(response.body || {});
    } catch (error) {
      res.status(500).json({
        success: false,
        message: error.message,
      });
    }
  };
};
