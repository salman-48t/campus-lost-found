module.exports = async function (context, req) {

    const body = req.body || {};

    const itemName = body.itemName;
    const location = body.location;
    const description = body.description;

    context.res = {
        status: 200,
        body: {
            success: true,
            message: "Lost item reported successfully",
            data: {
                itemName,
                location,
                description
            }
        }
    };

};