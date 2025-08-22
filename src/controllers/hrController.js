import { supabase } from "../config/supabase.js";

export async function getReport(req, res) {
  try {
    const { user_id, start_date, end_date } = req.query;

    let query = supabase
      .from("attendance")
      .select(
        `
        id,
        date,
        check_in_time,
        check_out_time,
        check_in_location,
        check_out_location,
        status,
        users(fullname, email)
      `
      );

    // filter berdasarkan user (optional)
    if (user_id) query = query.eq("user_id", user_id);

    // filter berdasarkan rentang tanggal (optional)
    if (start_date) query = query.gte("date", start_date);
    if (end_date) query = query.lte("date", end_date);

    const { data, error } = await query.order("date", { ascending: false });

    if (error) throw error;

    res.json({ report: data });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
}
