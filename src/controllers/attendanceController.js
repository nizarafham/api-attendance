import { supabase } from "../config/supabase.js";

// helper untuk konversi ke timestamp Postgres
function nowUTC() {
  return new Date().toISOString();
}

export async function checkIn(req, res) {
  try {
    const userId = req.user.id;
    const { latitude, longitude } = req.body;

    // cek apakah user sudah checkin hari ini
    const { data: existing, error: findError } = await supabase
      .from("attendance")
      .select("*")
      .eq("user_id", userId)
      .eq("date", new Date().toISOString().slice(0, 10)); // hanya tanggal

    if (findError) throw findError;
    if (existing && existing.length > 0 && existing[0].check_in_time) {
      return res.status(400).json({ error: "Already checked in today" });
    }

    let result;
    if (existing.length === 0) {
      // buat record baru
      const { data, error } = await supabase
        .from("attendance")
        .insert([
          {
            user_id: userId,
            date: new Date().toISOString().slice(0, 10),
            check_in_time: nowUTC(),
            check_in_location: `(${latitude},${longitude})`
          }
        ])
        .select();

      if (error) throw error;
      result = data[0];
    } else {
      // update record yang sudah ada (tapi belum checkin)
      const { data, error } = await supabase
        .from("attendance")
        .update({
          check_in_time: nowUTC(),
          check_in_location: `(${latitude},${longitude})`
        })
        .eq("id", existing[0].id)
        .select();

      if (error) throw error;
      result = data[0];
    }

    res.json({ message: "Check-in success", attendance: result });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
}

export async function checkOut(req, res) {
  try {
    const userId = req.user.id;
    const { latitude, longitude } = req.body;

    // cari record absensi hari ini
    const { data: existing, error: findError } = await supabase
      .from("attendance")
      .select("*")
      .eq("user_id", userId)
      .eq("date", new Date().toISOString().slice(0, 10));

    if (findError) throw findError;
    if (!existing || existing.length === 0) {
      return res.status(400).json({ error: "Check-in first before checkout" });
    }

    const todayRecord = existing[0];
    if (todayRecord.check_out_time) {
      return res.status(400).json({ error: "Already checked out today" });
    }

    const { data, error } = await supabase
      .from("attendance")
      .update({
        check_out_time: nowUTC(),
        check_out_location: `(${latitude},${longitude})`
      })
      .eq("id", todayRecord.id)
      .select();

    if (error) throw error;

    res.json({ message: "Check-out success", attendance: data[0] });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
}
