const Router = require("express");
const usersController = require("../controllers/usersController");
const router = new Router();

// *API (.../api/v1/auth/users/...)
router.get("/data", usersController.getUser); //* получаем данные пользователя из БД

module.exports = router;
