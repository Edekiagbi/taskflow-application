const pool = require("../config/database");

async function list(req, res, next) {
  try {
    const result = await pool.query(
      `SELECT p.*,
        (SELECT COUNT(*)::int FROM tasks t WHERE t.project_id=p.id) AS task_count,
        (SELECT COUNT(*)::int FROM tasks t WHERE t.project_id=p.id AND t.status='done') AS done_count
       FROM projects p WHERE p.user_id=$1 ORDER BY p.created_at DESC`,
      [req.user.sub]
    );
    res.json(result.rows);
  } catch (error) { next(error); }
}
async function create(req, res, next) {
  try {
    const result = await pool.query(
      "INSERT INTO projects (user_id,name,description) VALUES ($1,$2,$3) RETURNING *",
      [req.user.sub, req.body.name, req.body.description || ""]
    );
    res.status(201).json(result.rows[0]);
  } catch (error) { next(error); }
}
async function update(req, res, next) {
  try {
    const result = await pool.query(
      "UPDATE projects SET name=$1,description=$2 WHERE id=$3 AND user_id=$4 RETURNING *",
      [req.body.name, req.body.description || "", req.params.id, req.user.sub]
    );
    if (!result.rows[0]) return res.status(404).json({ error: "Project not found" });
    res.json(result.rows[0]);
  } catch (error) { next(error); }
}
async function remove(req, res, next) {
  try {
    const result = await pool.query("DELETE FROM projects WHERE id=$1 AND user_id=$2 RETURNING id", [req.params.id, req.user.sub]);
    if (!result.rows[0]) return res.status(404).json({ error: "Project not found" });
    res.status(204).send();
  } catch (error) { next(error); }
}

module.exports = { list, create, update, remove };

