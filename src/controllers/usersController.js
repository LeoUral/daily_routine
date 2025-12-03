/**
 * Класс для пользователей
 */
class UsersController {
  /**
   * Данные пользователя
   * @param {*} req
   * @param {*} res
   */
  async getUser(req, res) {
    try {
      console.log(`Class UserController -> getUser`); // test

      console.log(`BODY: `, req.body); // test

      res.json({ resutl: true });
    } catch (err) {
      console.log(`ERROR: `, err.message);
      res.json({ result: err.message });
    }
  }
}
module.exports = new UsersController();
