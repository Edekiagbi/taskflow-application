const pool = require("../config/database");

async function list(req, res, next) {
  try {
    const { status, project, search } = req.query;
    const values = [req.user.sub];
    const clauses = ["t.user_id=$1"];
    if (status) { values.push(status); clauses.push(`t.status=$${values.length}`); }
    if (project) { values.push(project); clauses.push(`t.project_id=$${values.length}`); }
    if (search) { values.push(`%${search}%`); clauses.push(`(t.title ILIKE $${values.length} OR t.description ILIKE $${values.length})`); }
    const result = await pool.query(
      `SELECT t.*, p.name AS project_name FROM tasks t
       LEFT JOIN projects p ON p.id=t.project_id
       WHERE ${clauses.join(" AND ")} ORDER BY t.created_at DESC`, values
    );
    res.json(result.rows);
  } catch (error) { next(error); }
}
async function create(req, res, next) {
  try {
    const { title, description = "", status = "todo", project_id = null, due_date = null } = req.body;
    const result = await pool.query(
      `INSERT INTO tasks (user_id,project_id,title,description,status,due_date)
       VALUES ($1,$2,$3,$4,$5,$6) RETURNING *`,
      [req.user.sub, project_id, title, description, status, due_date]
    );
    res.status(201).json(result.rows[0]);
  } catch (error) { next(error); }
}
async function update(req, res, next) {
  try {
    const { title, description = "", status = "todo", project_id = null, due_date = null } = req.body;
    const result = await pool.query(
      `UPDATE tasks SET title=$1,description=$2,status=$3,project_id=$4,due_date=$5
       WHERE id=$6 AND user_id=$7 RETURNING *`,
      [title, description, status, project_id, due_date, req.params.id, req.user.sub]
    );
    if (!result.rows[0]) return res.status(404).json({ error: "Task not found" });
    res.json(result.rows[0]);
  } catch (error) { next(error); }
}
async function remove(req, res, next) {
  try {
    const result = await pool.query("DELETE FROM tasks WHERE id=$1 AND user_id=$2 RETURNING id", [req.params.id, req.user.sub]);
    if (!result.rows[0]) return res.status(404).json({ error: "Task not found" });
    res.status(204).send();
  } catch (error) { next(error); }
}
async function stats(req, res, next) {
  try {
    const result = await pool.query(
      `SELECT COUNT(*)::int AS total,
       COUNT(*) FILTER (WHERE status='todo')::int AS todo,
       COUNT(*) FILTER (WHERE status='in_progress')::int AS in_progress,
       COUNT(*) FILTER (WHERE status='done')::int AS done
       FROM tasks WHERE user_id=$1`, [req.user.sub]
    );
    res.json(result.rows[0]);
  } catch (error) { next(error); }
}

module.exports = { list, create, update, remove, stats };
