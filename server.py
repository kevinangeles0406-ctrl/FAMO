# -*- coding: utf-8 -*-
import json
import os
from datetime import datetime
from com.sun.net.httpserver import HttpServer, HttpHandler
from java.io import ByteArrayOutputStream
from java.net import InetSocketAddress
from java.sql import DriverManager
from java.lang import Class, String as JString

BASE_DIR = os.path.dirname(os.path.abspath(__file__))

STATIC_FILES = {
    "/": ("index.html", "text/html; charset=utf-8"),
    "/index.html": ("index.html", "text/html; charset=utf-8"),
    "/app.js": ("app.js", "application/javascript; charset=utf-8"),
    "/style.css": ("style.css", "text/css; charset=utf-8"),
}

JDBC_URL = "jdbc:mysql://localhost:3306/famo_db?useSSL=false&serverTimezone=UTC&allowPublicKeyRetrieval=true"
DB_USER = "famo_user"
DB_PASS = "famo_password"

Class.forName("com.mysql.cj.jdbc.Driver")

def get_conn():
    return DriverManager.getConnection(JDBC_URL, DB_USER, DB_PASS)

def now_iso():
    return datetime.utcnow().strftime("%Y-%m-%dT%H:%M:%SZ")

def to_sql_dt(iso_str):
    if not iso_str:
        return datetime.utcnow().strftime("%Y-%m-%d %H:%M:%S")
    clean = str(iso_str).replace("T", " ").replace("Z", "")
    if len(clean) == 10:
        clean += " 00:00:00"
    elif len(clean) == 16:
        clean += ":00"
    return clean[:19]

def read_json(exchange):
    stream = exchange.getRequestBody()
    baos = ByteArrayOutputStream()
    b = stream.read()
    while b != -1:
        baos.write(b)
        b = stream.read()
    stream.close()
    raw = JString(baos.toByteArray(), "UTF-8")
    text = str(raw).strip()
    if not text:
        return {}
    return json.loads(text)

def send_bytes(exchange, code, content_type, body):
    if isinstance(body, unicode):
        raw_bytes = JString(body).getBytes("UTF-8")
    else:
        raw_bytes = JString(str(body), "UTF-8").getBytes("UTF-8")

    h = exchange.getResponseHeaders()
    h.set("Content-Type", content_type)
    h.set("Access-Control-Allow-Origin", "*")
    h.set("Access-Control-Allow-Methods", "GET, POST, OPTIONS")
    h.set("Access-Control-Allow-Headers", "Content-Type")
    exchange.sendResponseHeaders(code, len(raw_bytes))
    out = exchange.getResponseBody()
    out.write(raw_bytes)
    out.close()

def send_json(exchange, code, payload):
    body = json.dumps(payload)
    send_bytes(exchange, code, "application/json; charset=utf-8", body)

def seed_if_empty(conn):
    cur = conn.createStatement()
    rs = cur.executeQuery("SELECT COUNT(*) AS cnt FROM items")
    rs.next()
    if rs.getInt("cnt") > 0:
        rs.close()
        cur.close()
        return
    rs.close()
    cur.close()

    facs = [
        ("FAC-GYM", "Gymnasium", "Covered court for sports, assemblies and large campus events", "Main Campus Grounds", 500),
        ("FAC-AVR", "Audio-Visual Room (AVR)", "Air-conditioned room with projector, sound system and seating", "Academic Building, 2nd Floor", 80),
        ("FAC-CONF", "Conference Room", "Meeting room with whiteboard and conference table", "Administration Building", 25),
    ]
    ps = conn.prepareStatement("INSERT INTO facilities (code, name, description, location, capacity) VALUES (?, ?, ?, ?, ?)")
    for f in facs:
        for idx, val in enumerate(f, start=1):
            ps.setObject(idx, val)
        ps.executeUpdate()
    ps.close()

    items = [
        ("FAMO-001", "Multimedia Projector", "Epson EB-X06 with HDMI and power cord", "FAMO Storage Cabinet A", 3, 3, 0, 0),
        ("FAMO-002", "Wireless Microphone Set", "Dual UHF handheld wireless microphones with receiver", "AVR Control Booth", 3, 3, 0, 0),
        ("FAMO-003", "Heavy-Duty Extension Cord (20m)", "4-gang universal outlet reel, 2500W capacity", "FAMO Storage Rack B", 8, 6, 0, 0),
        ("FAMO-004", "Portable Sound System", "15-inch trolley PA speaker with Bluetooth and tripod stand", "Gymnasium Bodega", 2, 1, 0, 0),
        ("FAMO-005", "Monoblock Chairs", "White heavy-duty plastic chairs for campus events", "Gymnasium Bodega", 100, 100, 0, 0),
        ("FAMO-006", "Folding Banquet Table (6ft)", "Steel frame foldable utility table", "FAMO Hallway Annex", 12, 12, 0, 0),
        ("FAMO-007", "HDMI Cable (10 Meters)", "Braided high-speed 4K HDMI cable", "FAMO Storage Cabinet A", 2, 0, 2, 0),
        ("FAMO-008", "Megaphone (Rechargeable)", "25W handheld bullhorn with detachable mic", "FAMO Main Office", 3, 3, 0, 0),
    ]
    ps = conn.prepareStatement("INSERT INTO items (code, name, description, location, total_qty, avail_qty, repair_qty, archived) VALUES (?, ?, ?, ?, ?, ?, ?, ?)")
    for it in items:
        for idx, val in enumerate(it, start=1):
            ps.setObject(idx, val)
        ps.executeUpdate()
    ps.close()

    mt = conn.prepareStatement("INSERT INTO maintenance_tickets (id, item_code, qty, issue, source_label, status, reported_by, technician, reported_at, note) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)")
    for idx, val in enumerate(["MT-001", "FAMO-007", 2, "Damaged connectors", "Manual report", "in repair", "Head of FAMO", "FAMO maintenance team", "2026-11-20 10:00:00", None], start=1):
        mt.setObject(idx, val)
    mt.executeUpdate()
    mt.close()

    tx = conn.prepareStatement("INSERT INTO transactions (id, tx_time, tx_type, item_code, effect, ref_code, processed_by, note) VALUES (?, ?, ?, ?, ?, ?, ?, ?)")
    tx_rows = [
        ("TX-0001", "2026-11-20 10:00:00", "Maintenance reported", "FAMO-007", "Available -2, under repair +2", "MT-001", "Head of FAMO", "Damaged connectors"),
        ("TX-0002", "2026-11-25 07:30:00", "Release", "FAMO-005", "Available -20", "REQ-2026-101", "R. Mendoza (Maintenance Staff)", "Released by R. Mendoza (Maintenance Staff)"),
        ("TX-0003", "2026-11-26 12:10:00", "Return: Good Condition", "FAMO-005", "Available +20", "REQ-2026-101", "Head of FAMO", ""),
        ("TX-0004", "2026-11-29 08:45:00", "Release", "FAMO-004", "Available -1", "REQ-2026-102", "R. Mendoza (Maintenance Staff)", "Released by R. Mendoza (Maintenance Staff)"),
    ]
    for r in tx_rows:
        for idx, val in enumerate(r, start=1):
            tx.setObject(idx, val)
        tx.executeUpdate()
    tx.close()

    reqs = [
        ("REQ-2026-101", "Abby P. Mendoza", "2024-00188-MG-0", "student", "DIT 3-1", "FAMO-005", 20, "Student Council General Assembly", "2026-11-25", "2026-11-25", "returned", "R. Mendoza (Maintenance Staff)", "Good Condition", "2026-11-24 09:00:00"),
        ("REQ-2026-102", "Inst. Clifford S. Togonon", "FAC-0089", "faculty", "Information Technology Faculty", "FAMO-004", 1, "Faculty Extension Seminar", "2026-11-29", "2026-11-29", "released", "R. Mendoza (Maintenance Staff)", None, "2026-11-28 10:00:00"),
        ("REQ-2026-103", "Inst. Clifford S. Togonon", "FAC-0089", "faculty", "Information Technology Faculty", "FAMO-002", 1, "IT Department Research Colloquium at AVR", "2026-11-30", "2026-11-30", "approved", None, None, "2026-11-29 16:00:00"),
        ("REQ-2026-104", "Joyce Barcelona", "2024-00142-MG-0", "student", "DIT 3-1 / College of Education", "FAMO-001", 1, "DIT 3 Thesis Proposal Defense at Room 202", "2026-11-30", "2026-11-30", "pending", None, None, "2026-11-30 07:55:00"),
    ]
    pr = conn.prepareStatement("INSERT INTO borrow_requests (id, requester_name, sid, role, dept, item_code, qty, purpose, date_from, date_to, status, rel_by, outcome, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)")
    for r in reqs:
        for idx, val in enumerate(r, start=1):
            pr.setObject(idx, val)
        pr.executeUpdate()
    pr.close()

    rlogs = [
        ("REQ-2026-101", "2026-11-24 09:00:00", "pending", "Abby P. Mendoza", "Request submitted online"),
        ("REQ-2026-101", "2026-11-24 14:00:00", "approved", "Head of FAMO", "Approved by FAMO"),
        ("REQ-2026-101", "2026-11-25 07:30:00", "released", "R. Mendoza (Maintenance Staff)", "Released 20 unit(s) to borrower"),
        ("REQ-2026-101", "2026-11-26 12:10:00", "returned", "Head of FAMO", "Returned: Good Condition"),
        ("REQ-2026-102", "2026-11-28 10:00:00", "pending", "Inst. Clifford S. Togonon", "Request submitted online"),
        ("REQ-2026-102", "2026-11-28 15:00:00", "approved", "Head of FAMO", "Approved by FAMO"),
        ("REQ-2026-102", "2026-11-29 08:45:00", "released", "R. Mendoza (Maintenance Staff)", "Released 1 unit(s) to borrower"),
        ("REQ-2026-103", "2026-11-29 16:00:00", "pending", "Inst. Clifford S. Togonon", "Request submitted online"),
        ("REQ-2026-103", "2026-11-30 08:10:00", "approved", "Head of FAMO", "Approved by FAMO"),
        ("REQ-2026-104", "2026-11-30 07:55:00", "pending", "Joyce Barcelona", "Request submitted online"),
    ]
    pl = conn.prepareStatement("INSERT INTO request_logs (request_id, log_time, status_code, actor_name, message) VALUES (?, ?, ?, ?, ?)")
    for row in rlogs:
        for idx, val in enumerate(row, start=1):
            pl.setObject(idx, val)
        pl.executeUpdate()
    pl.close()

    res_rows = [
        ("RES-2026-001", "FAC-AVR", "Inst. Clifford S. Togonon", "FAC-0089", "faculty", "Information Technology Faculty", "2026-12-02", "13:00:00", "16:00:00", 60, "IT Department Research Colloquium", "approved"),
        ("RES-2026-002", "FAC-GYM", "Joyce Barcelona", "2024-00142-MG-0", "student", "DIT 3-1 / College of Education", "2026-12-05", "08:00:00", "12:00:00", 120, "DIT 3 Thesis Presentation Day", "pending"),
    ]
    pres = conn.prepareStatement("INSERT INTO reservations (id, facility_code, requester_name, sid, role, dept, res_date, time_from, time_to, attendees, purpose, status) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)")
    for row in res_rows:
        for idx, val in enumerate(row, start=1):
            pres.setObject(idx, val)
        pres.executeUpdate()
    pres.close()

    res_logs = [
        ("RES-2026-001", "2026-11-29 09:00:00", "pending", "Inst. Clifford S. Togonon", "Reservation submitted online"),
        ("RES-2026-001", "2026-11-30 08:30:00", "approved", "Head of FAMO", "Approved by FAMO"),
        ("RES-2026-002", "2026-11-30 07:50:00", "pending", "Joyce Barcelona", "Reservation submitted online"),
    ]
    prl = conn.prepareStatement("INSERT INTO reservation_logs (reservation_id, log_time, status_code, actor_name, message) VALUES (?, ?, ?, ?, ?)")
    for row in res_logs:
        for idx, val in enumerate(row, start=1):
            prl.setObject(idx, val)
        prl.executeUpdate()
    prl.close()

def fetch_full_state(conn):
    seed_if_empty(conn)
    st = conn.createStatement()

    items = []
    rs = st.executeQuery("SELECT * FROM items ORDER BY code")
    while rs.next():
        items.append({
            "code": rs.getString("code"),
            "name": rs.getString("name"),
            "desc": rs.getString("description") or "",
            "loc": rs.getString("location"),
            "total": rs.getInt("total_qty"),
            "avail": rs.getInt("avail_qty"),
            "repair": rs.getInt("repair_qty"),
            "arch": bool(rs.getInt("archived")),
        })
    rs.close()

    logs_by_req = {}
    rs = st.executeQuery("SELECT * FROM request_logs ORDER BY id ASC")
    while rs.next():
        rid = rs.getString("request_id")
        logs_by_req.setdefault(rid, []).append({
            "t": str(rs.getTimestamp("log_time")).replace(" ", "T"),
            "s": rs.getString("status_code"),
            "by": rs.getString("actor_name"),
            "txt": rs.getString("message"),
        })
    rs.close()

    reqs = []
    max_req_num = 104
    rs = st.executeQuery("SELECT * FROM borrow_requests ORDER BY created_at ASC, id ASC")
    while rs.next():
        rid = rs.getString("id")
        try:
            num = int(rid.split("-")[-1])
            if num >= max_req_num:
                max_req_num = num + 1
        except Exception:
            pass
        reqs.append({
            "id": rid,
            "name": rs.getString("requester_name"),
            "sid": rs.getString("sid"),
            "role": rs.getString("role"),
            "dept": rs.getString("dept"),
            "code": rs.getString("item_code"),
            "qty": rs.getInt("qty"),
            "purpose": rs.getString("purpose"),
            "from": str(rs.getDate("date_from")),
            "to": str(rs.getDate("date_to")),
            "status": rs.getString("status"),
            "relBy": rs.getString("rel_by"),
            "outcome": rs.getString("outcome"),
            "log": logs_by_req.get(rid, []),
        })
    rs.close()

    tx = []
    rs = st.executeQuery("SELECT * FROM transactions ORDER BY id ASC")
    while rs.next():
        tx.append({
            "id": rs.getString("id"),
            "t": str(rs.getTimestamp("tx_time")).replace(" ", "T"),
            "type": rs.getString("tx_type"),
            "code": rs.getString("item_code"),
            "eff": rs.getString("effect"),
            "ref": rs.getString("ref_code"),
            "by": rs.getString("processed_by"),
            "note": rs.getString("note") or "",
        })
    rs.close()

    mt = []
    rs = st.executeQuery("SELECT * FROM maintenance_tickets ORDER BY id ASC")
    while rs.next():
        mt.append({
            "id": rs.getString("id"),
            "code": rs.getString("item_code"),
            "qty": rs.getInt("qty"),
            "issue": rs.getString("issue"),
            "source": rs.getString("source_label"),
            "status": rs.getString("status"),
            "by": rs.getString("reported_by"),
            "tech": rs.getString("technician") or "",
            "rep": str(rs.getTimestamp("reported_at")).replace(" ", "T"),
            "note": rs.getString("note") or "",
        })
    rs.close()

    fac = []
    rs = st.executeQuery("SELECT * FROM facilities ORDER BY code")
    while rs.next():
        fac.append({
            "code": rs.getString("code"),
            "name": rs.getString("name"),
            "desc": rs.getString("description") or "",
            "loc": rs.getString("location"),
            "cap": rs.getInt("capacity"),
        })
    rs.close()

    rlogs_by_res = {}
    rs = st.executeQuery("SELECT * FROM reservation_logs ORDER BY id ASC")
    while rs.next():
        resid = rs.getString("reservation_id")
        rlogs_by_res.setdefault(resid, []).append({
            "t": str(rs.getTimestamp("log_time")).replace(" ", "T"),
            "s": rs.getString("status_code"),
            "by": rs.getString("actor_name"),
            "txt": rs.getString("message"),
        })
    rs.close()

    res = []
    max_res_num = 1
    rs = st.executeQuery("SELECT * FROM reservations ORDER BY id ASC")
    while rs.next():
        resid = rs.getString("id")
        try:
            num = int(resid.split("-")[-1])
            if num >= max_res_num:
                max_res_num = num + 1
        except Exception:
            pass
        res.append({
            "id": resid,
            "fcode": rs.getString("facility_code"),
            "name": rs.getString("requester_name"),
            "sid": rs.getString("sid"),
            "role": rs.getString("role"),
            "dept": rs.getString("dept"),
            "date": str(rs.getDate("res_date")),
            "from": str(rs.getTime("time_from"))[:5],
            "to": str(rs.getTime("time_to"))[:5],
            "att": rs.getInt("attendees"),
            "purpose": rs.getString("purpose"),
            "status": rs.getString("status"),
            "log": rlogs_by_res.get(resid, []),
        })
    rs.close()

    audit = []
    rs = st.executeQuery("SELECT * FROM audit_logs ORDER BY id ASC")
    while rs.next():
        audit.append({
            "t": str(rs.getTimestamp("log_time")).replace(" ", "T"),
            "by": rs.getString("actor_name"),
            "txt": rs.getString("detail"),
        })
    rs.close()
    st.close()

    return {
        "items": items,
        "reqs": reqs,
        "audit": audit,
        "n": max_req_num,
        "tx": tx,
        "mt": mt,
        "fac": fac,
        "res": res,
        "rn": max_res_num,
    }

def next_tx_id(conn):
    st = conn.createStatement()
    rs = st.executeQuery("SELECT id FROM transactions ORDER BY id DESC LIMIT 1")
    num = 0
    if rs.next():
        try:
            num = int(rs.getString("id").split("-")[-1])
        except Exception:
            num = 0
    rs.close()
    st.close()
    return "TX-%04d" % (num + 1)

def add_tx(conn, tx_type, code, eff, ref, by_name, note=""):
    ps = conn.prepareStatement("INSERT INTO transactions (id, tx_time, tx_type, item_code, effect, ref_code, processed_by, note) VALUES (?, ?, ?, ?, ?, ?, ?, ?)")
    ps.setString(1, next_tx_id(conn))
    ps.setString(2, to_sql_dt(now_iso()))
    ps.setString(3, tx_type)
    ps.setString(4, code)
    ps.setString(5, eff)
    ps.setString(6, ref)
    ps.setString(7, by_name)
    ps.setString(8, note)
    ps.executeUpdate()
    ps.close()

def add_audit(conn, by_name, detail):
    ps = conn.prepareStatement("INSERT INTO audit_logs (log_time, actor_name, detail) VALUES (?, ?, ?)")
    ps.setString(1, to_sql_dt(now_iso()))
    ps.setString(2, by_name)
    ps.setString(3, detail)
    ps.executeUpdate()
    ps.close()

class StaticHandler(HttpHandler):
    def handle(self, exchange):
        method = exchange.getRequestMethod()
        path = exchange.getRequestURI().getPath()
        if method not in ("GET", "HEAD"):
            send_json(exchange, 405, {"error": "Method not allowed"})
            return

        if path not in STATIC_FILES:
            send_json(exchange, 404, {"error": "Not found"})
            return

        filename, content_type = STATIC_FILES[path]
        filepath = os.path.join(BASE_DIR, filename)
        if not os.path.isfile(filepath):
            send_json(exchange, 404, {"error": "%s missing in files folder" % filename})
            return

        with open(filepath, "rb") as f:
            body = f.read()

        if method == "HEAD":
            h = exchange.getResponseHeaders()
            h.set("Content-Type", content_type)
            exchange.sendResponseHeaders(200, -1)
            return

        send_bytes(exchange, 200, content_type, body)

class ApiHandler(HttpHandler):
    def handle(self, exchange):
        method = exchange.getRequestMethod()
        path = exchange.getRequestURI().getPath()
        if method == "OPTIONS":
            send_json(exchange, 204, {})
            return

        conn = get_conn()
        conn.setAutoCommit(False)
        try:
            if method == "GET" and path == "/api/state":
                state = fetch_full_state(conn)
                conn.commit()
                send_json(exchange, 200, state)
                return

            if method == "POST" and path == "/api/requests":
                d = read_json(exchange)
                ps = conn.prepareStatement("SELECT avail_qty FROM items WHERE code = ? FOR UPDATE")
                ps.setString(1, d["code"])
                rs = ps.executeQuery()
                if not rs.next():
                    conn.rollback()
                    send_json(exchange, 404, {"error": "Item not found"})
                    return
                avail = rs.getInt("avail_qty")
                rs.close()
                ps.close()
                qty = int(d["qty"])
                if qty < 1 or qty > avail:
                    conn.rollback()
                    send_json(exchange, 400, {"error": "Only %d available." % avail})
                    return

                st = conn.createStatement()
                rnum = st.executeQuery("SELECT id FROM borrow_requests ORDER BY id DESC LIMIT 1")
                n = 105
                if rnum.next():
                    try:
                        n = int(rnum.getString("id").split("-")[-1]) + 1
                    except Exception:
                        pass
                rnum.close()
                st.close()
                rid = "REQ-2026-%d" % n

                ins = conn.prepareStatement("INSERT INTO borrow_requests (id, requester_name, sid, role, dept, item_code, qty, purpose, date_from, date_to, status, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'pending', ?)")
                for idx, val in enumerate([rid, d["name"], d["sid"], d["role"], d["dept"], d["code"], qty, d["purpose"], d["from"], d["to"], to_sql_dt(now_iso())], start=1):
                    ins.setObject(idx, val)
                ins.executeUpdate()
                ins.close()

                lg = conn.prepareStatement("INSERT INTO request_logs (request_id, log_time, status_code, actor_name, message) VALUES (?, ?, 'pending', ?, 'Request submitted online')")
                lg.setString(1, rid)
                lg.setString(2, to_sql_dt(now_iso()))
                lg.setString(3, d["name"])
                lg.executeUpdate()
                lg.close()

                conn.commit()
                send_json(exchange, 201, {"id": rid, "state": fetch_full_state(conn)})
                return

            if method == "POST" and path == "/api/requests/action":
                d = read_json(exchange)
                act = d.get("action")
                rid = d.get("id")
                actor = d.get("actor", "FAMO Admin")

                if act in ("approve", "reject"):
                    status = "approved" if act == "approve" else "rejected"
                    note = d.get("note", "").strip()
                    msg = "Approved by FAMO" if status == "approved" else ("Rejected: " + note if note else "Rejected")
                    up = conn.prepareStatement("UPDATE borrow_requests SET status = ? WHERE id = ?")
                    up.setString(1, status)
                    up.setString(2, rid)
                    up.executeUpdate()
                    up.close()

                    lg = conn.prepareStatement("INSERT INTO request_logs (request_id, log_time, status_code, actor_name, message) VALUES (?, ?, ?, ?, ?)")
                    lg.setString(1, rid)
                    lg.setString(2, to_sql_dt(now_iso()))
                    lg.setString(3, status)
                    lg.setString(4, actor)
                    lg.setString(5, msg)
                    lg.executeUpdate()
                    lg.close()

                elif act == "release":
                    rel_by = (d.get("relBy") or actor).strip()
                    sel = conn.prepareStatement("SELECT item_code, qty FROM borrow_requests WHERE id = ?")
                    sel.setString(1, rid)
                    rs = sel.executeQuery()
                    if not rs.next():
                        conn.rollback()
                        send_json(exchange, 404, {"error": "Request not found"})
                        return
                    code = rs.getString("item_code")
                    qty = rs.getInt("qty")
                    rs.close()
                    sel.close()

                    chk = conn.prepareStatement("SELECT avail_qty FROM items WHERE code = ? FOR UPDATE")
                    chk.setString(1, code)
                    irs = chk.executeQuery()
                    irs.next()
                    avail = irs.getInt("avail_qty")
                    irs.close()
                    chk.close()
                    if avail < qty:
                        conn.rollback()
                        send_json(exchange, 400, {"error": "Not enough stock to release."})
                        return

                    up_i = conn.prepareStatement("UPDATE items SET avail_qty = avail_qty - ? WHERE code = ?")
                    up_i.setInt(1, qty)
                    up_i.setString(2, code)
                    up_i.executeUpdate()
                    up_i.close()

                    up_r = conn.prepareStatement("UPDATE borrow_requests SET status = 'released', rel_by = ? WHERE id = ?")
                    up_r.setString(1, rel_by)
                    up_r.setString(2, rid)
                    up_r.executeUpdate()
                    up_r.close()

                    add_tx(conn, "Release", code, "Available -%d" % qty, rid, rel_by, "Released by " + rel_by)
                    lg = conn.prepareStatement("INSERT INTO request_logs (request_id, log_time, status_code, actor_name, message) VALUES (?, ?, 'released', ?, ?)")
                    lg.setString(1, rid)
                    lg.setString(2, to_sql_dt(now_iso()))
                    lg.setString(3, rel_by)
                    lg.setString(4, "Released %d unit(s) to borrower" % qty)
                    lg.executeUpdate()
                    lg.close()

                elif act == "return":
                    outcome_key = d.get("outcome", "good")
                    remarks = (d.get("remarks") or "").strip()
                    labels = {"good": "Good Condition", "damaged": "Damaged", "lost": "Lost", "replaced": "Replaced"}
                    lab = labels.get(outcome_key, "Good Condition")

                    sel = conn.prepareStatement("SELECT item_code, qty FROM borrow_requests WHERE id = ?")
                    sel.setString(1, rid)
                    rs = sel.executeQuery()
                    if not rs.next():
                        conn.rollback()
                        send_json(exchange, 404, {"error": "Request not found"})
                        return
                    code = rs.getString("item_code")
                    qty = rs.getInt("qty")
                    rs.close()
                    sel.close()

                    if outcome_key in ("good", "replaced"):
                        q = "UPDATE items SET avail_qty = avail_qty + ? WHERE code = ?"
                        eff = "Available +%d" % qty
                    elif outcome_key == "damaged":
                        q = "UPDATE items SET repair_qty = repair_qty + ? WHERE code = ?"
                        eff = "Under repair +%d" % qty
                    else:
                        q = "UPDATE items SET total_qty = total_qty - ? WHERE code = ?"
                        eff = "Total -%d" % qty

                    up_i = conn.prepareStatement(q)
                    up_i.setInt(1, qty)
                    up_i.setString(2, code)
                    up_i.executeUpdate()
                    up_i.close()

                    up_r = conn.prepareStatement("UPDATE borrow_requests SET status = 'returned', outcome = ? WHERE id = ?")
                    up_r.setString(1, lab)
                    up_r.setString(2, rid)
                    up_r.executeUpdate()
                    up_r.close()

                    add_tx(conn, "Return: " + lab, code, eff, rid, actor, remarks)
                    if outcome_key == "damaged":
                        st = conn.createStatement()
                        mrs = st.executeQuery("SELECT COUNT(*) AS cnt FROM maintenance_tickets")
                        mrs.next()
                        mt_id = "MT-%03d" % (mrs.getInt("cnt") + 1)
                        mrs.close()
                        st.close()
                        mt = conn.prepareStatement("INSERT INTO maintenance_tickets (id, item_code, qty, issue, source_label, status, reported_by, technician, reported_at, note) VALUES (?, ?, ?, ?, ?, 'reported', ?, '', ?, '')")
                        for idx, val in enumerate([mt_id, code, qty, remarks or "Damaged on return", "Return " + rid, actor, to_sql_dt(now_iso())], start=1):
                            mt.setObject(idx, val)
                        mt.executeUpdate()
                        mt.close()

                    lg = conn.prepareStatement("INSERT INTO request_logs (request_id, log_time, status_code, actor_name, message) VALUES (?, ?, 'returned', ?, ?)")
                    lg.setString(1, rid)
                    lg.setString(2, to_sql_dt(now_iso()))
                    lg.setString(3, actor)
                    lg.setString(4, "Returned: " + lab + (" (" + remarks + ")" if remarks else ""))
                    lg.executeUpdate()
                    lg.close()

                conn.commit()
                send_json(exchange, 200, {"state": fetch_full_state(conn)})
                return

            if method == "POST" and path == "/api/items/save":
                d = read_json(exchange)
                actor = d.get("actor", "FAMO Admin")
                code = (d.get("code") or "").strip()
                name = d["name"].strip()
                loc = d["loc"].strip()
                desc = (d.get("desc") or "").strip()
                total = int(d["total"])
                avail = int(d["avail"])
                repair = int(d.get("repair", 0))

                if avail + repair > total:
                    conn.rollback()
                    send_json(exchange, 400, {"error": "Available plus under repair cannot exceed total units."})
                    return

                if code:
                    up = conn.prepareStatement("UPDATE items SET name=?, description=?, location=?, total_qty=?, avail_qty=? WHERE code=?")
                    for idx, val in enumerate([name, desc, loc, total, avail, code], start=1):
                        up.setObject(idx, val)
                    up.executeUpdate()
                    up.close()
                    add_audit(conn, actor, "Updated " + name)
                    add_tx(conn, "Stock adjusted", code, "Total %d, available %d" % (total, avail), "-", actor, name)
                else:
                    st = conn.createStatement()
                    rs = st.executeQuery("SELECT code FROM items ORDER BY code DESC LIMIT 1")
                    n = 1
                    if rs.next():
                        try:
                            n = int(rs.getString("code").split("-")[-1]) + 1
                        except Exception:
                            pass
                    rs.close()
                    st.close()
                    code = "FAMO-%03d" % n
                    ins = conn.prepareStatement("INSERT INTO items (code, name, description, location, total_qty, avail_qty, repair_qty, archived) VALUES (?, ?, ?, ?, ?, ?, 0, 0)")
                    for idx, val in enumerate([code, name, desc, loc, total, avail], start=1):
                        ins.setObject(idx, val)
                    ins.executeUpdate()
                    ins.close()
                    add_audit(conn, actor, "Added %s (%s)" % (name, code))
                    add_tx(conn, "Item added", code, "Total %d" % total, "-", actor, name)

                conn.commit()
                send_json(exchange, 200, {"state": fetch_full_state(conn)})
                return

            if method == "POST" and path == "/api/reservations":
                d = read_json(exchange)
                fcode = d["fcode"]
                rdate = d["date"]
                t1 = d["from"]
                t2 = d["to"]
                att = int(d["att"])

                fps = conn.prepareStatement("SELECT name, capacity FROM facilities WHERE code = ?")
                fps.setString(1, fcode)
                frs = fps.executeQuery()
                if not frs.next():
                    conn.rollback()
                    send_json(exchange, 404, {"error": "Facility not found"})
                    return
                fname = frs.getString("name")
                cap = frs.getInt("capacity")
                frs.close()
                fps.close()

                if t2 <= t1:
                    conn.rollback()
                    send_json(exchange, 400, {"error": "End time must be after the start time."})
                    return
                if att > cap:
                    conn.rollback()
                    send_json(exchange, 400, {"error": "Capacity is %d people." % cap})
                    return

                cps = conn.prepareStatement("SELECT time_from, time_to FROM reservations WHERE facility_code = ? AND status = 'approved' AND res_date = ? AND ? < time_to AND time_from < ?")
                cps.setString(1, fcode)
                cps.setString(2, rdate)
                cps.setString(3, t1 + ":00")
                cps.setString(4, t2 + ":00")
                crs = cps.executeQuery()
                if crs.next():
                    k1 = str(crs.getTime("time_from"))[:5]
                    k2 = str(crs.getTime("time_to"))[:5]
                    crs.close()
                    cps.close()
                    conn.rollback()
                    send_json(exchange, 409, {"error": "%s is already booked %s-%s on that date." % (fname, k1, k2)})
                    return
                crs.close()
                cps.close()

                st = conn.createStatement()
                rrs = st.executeQuery("SELECT COUNT(*) AS cnt FROM reservations")
                rrs.next()
                resid = "RES-2026-%03d" % (rrs.getInt("cnt") + 1)
                rrs.close()
                st.close()

                ins = conn.prepareStatement("INSERT INTO reservations (id, facility_code, requester_name, sid, role, dept, res_date, time_from, time_to, attendees, purpose, status) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'pending')")
                for idx, val in enumerate([resid, fcode, d["name"], d["sid"], d["role"], d["dept"], rdate, t1 + ":00", t2 + ":00", att, d["purpose"]], start=1):
                    ins.setObject(idx, val)
                ins.executeUpdate()
                ins.close()

                lg = conn.prepareStatement("INSERT INTO reservation_logs (reservation_id, log_time, status_code, actor_name, message) VALUES (?, ?, 'pending', ?, 'Reservation submitted online')")
                lg.setString(1, resid)
                lg.setString(2, to_sql_dt(now_iso()))
                lg.setString(3, d["name"])
                lg.executeUpdate()
                lg.close()

                conn.commit()
                send_json(exchange, 201, {"id": resid, "state": fetch_full_state(conn)})
                return

            if method == "POST" and path == "/api/reservations/action":
                d = read_json(exchange)
                resid = d["id"]
                status = d["status"]
                actor = d.get("actor", "FAMO Admin")
                note = (d.get("note") or "").strip()

                if status == "approved":
                    sel = conn.prepareStatement("SELECT facility_code, res_date, time_from, time_to FROM reservations WHERE id = ?")
                    sel.setString(1, resid)
                    rs = sel.executeQuery()
                    if rs.next():
                        fcode = rs.getString("facility_code")
                        rdate = str(rs.getDate("res_date"))
                        t1 = str(rs.getTime("time_from"))
                        t2 = str(rs.getTime("time_to"))
                        rs.close()
                        sel.close()

                        cps = conn.prepareStatement("SELECT id, time_from, time_to FROM reservations WHERE id <> ? AND facility_code = ? AND status = 'approved' AND res_date = ? AND ? < time_to AND time_from < ?")
                        cps.setString(1, resid)
                        cps.setString(2, fcode)
                        cps.setString(3, rdate)
                        cps.setString(4, t1)
                        cps.setString(5, t2)
                        crs = cps.executeQuery()
                        if crs.next():
                            kid = crs.getString("id")
                            k1 = str(crs.getTime("time_from"))[:5]
                            k2 = str(crs.getTime("time_to"))[:5]
                            crs.close()
                            cps.close()
                            conn.rollback()
                            send_json(exchange, 409, {"error": "Conflict: %s is already approved for %s-%s." % (kid, k1, k2)})
                            return
                        crs.close()
                        cps.close()
                    else:
                        rs.close()
                        sel.close()

                up = conn.prepareStatement("UPDATE reservations SET status = ? WHERE id = ?")
                up.setString(1, status)
                up.setString(2, resid)
                up.executeUpdate()
                up.close()

                base_msg = {"approved": "Approved by FAMO", "rejected": "Rejected", "cancelled": "Booking cancelled by requester"}.get(status, status)
                msg = base_msg + (": " + note if note else "")
                lg = conn.prepareStatement("INSERT INTO reservation_logs (reservation_id, log_time, status_code, actor_name, message) VALUES (?, ?, ?, ?, ?)")
                lg.setString(1, resid)
                lg.setString(2, to_sql_dt(now_iso()))
                lg.setString(3, status)
                lg.setString(4, actor)
                lg.setString(5, msg)
                lg.executeUpdate()
                lg.close()

                add_audit(conn, actor, status[0].upper() + status[1:] + " reservation " + resid)
                conn.commit()
                send_json(exchange, 200, {"state": fetch_full_state(conn)})
                return

            if method == "POST" and path == "/api/maintenance/create":
                d = read_json(exchange)
                code = d["code"]
                qty = int(d["qty"])
                issue = d["issue"].strip()
                actor = d.get("actor", "FAMO Admin")

                chk = conn.prepareStatement("SELECT avail_qty FROM items WHERE code = ? FOR UPDATE")
                chk.setString(1, code)
                rs = chk.executeQuery()
                if not rs.next():
                    conn.rollback()
                    send_json(exchange, 404, {"error": "Item not found"})
                    return
                avail = rs.getInt("avail_qty")
                rs.close()
                chk.close()
                if qty < 1 or qty > avail:
                    conn.rollback()
                    send_json(exchange, 400, {"error": "Only %d available." % avail})
                    return

                up = conn.prepareStatement("UPDATE items SET avail_qty = avail_qty - ?, repair_qty = repair_qty + ? WHERE code = ?")
                up.setInt(1, qty)
                up.setInt(2, qty)
                up.setString(3, code)
                up.executeUpdate()
                up.close()

                st = conn.createStatement()
                mrs = st.executeQuery("SELECT COUNT(*) AS cnt FROM maintenance_tickets")
                mrs.next()
                mt_id = "MT-%03d" % (mrs.getInt("cnt") + 1)
                mrs.close()
                st.close()

                ins = conn.prepareStatement("INSERT INTO maintenance_tickets (id, item_code, qty, issue, source_label, status, reported_by, technician, reported_at, note) VALUES (?, ?, ?, ?, 'Manual report', 'reported', ?, '', ?, '')")
                for idx, val in enumerate([mt_id, code, qty, issue, actor, to_sql_dt(now_iso())], start=1):
                    ins.setObject(idx, val)
                ins.executeUpdate()
                ins.close()

                add_tx(conn, "Maintenance reported", code, "Available -%d, under repair +%d" % (qty, qty), mt_id, actor, issue)
                conn.commit()
                send_json(exchange, 201, {"id": mt_id, "state": fetch_full_state(conn)})
                return

            if method == "POST" and path == "/api/maintenance/action":
                d = read_json(exchange)
                mt_id = d["id"]
                kind = d["kind"]
                val = (d.get("value") or "").strip()
                actor = d.get("actor", "FAMO Admin")

                sel = conn.prepareStatement("SELECT item_code, qty FROM maintenance_tickets WHERE id = ?")
                sel.setString(1, mt_id)
                rs = sel.executeQuery()
                if not rs.next():
                    conn.rollback()
                    send_json(exchange, 404, {"error": "Ticket not found"})
                    return
                code = rs.getString("item_code")
                qty = rs.getInt("qty")
                rs.close()
                sel.close()

                if kind == "off" and not val:
                    conn.rollback()
                    send_json(exchange, 400, {"error": "Enter a reason."})
                    return

                if kind == "start":
                    tech = val or "FAMO maintenance team"
                    up = conn.prepareStatement("UPDATE maintenance_tickets SET status = 'in repair', technician = ? WHERE id = ?")
                    up.setString(1, tech)
                    up.setString(2, mt_id)
                    up.executeUpdate()
                    up.close()
                    add_tx(conn, "Repair started", code, "%d unit(s) sent to repair" % qty, mt_id, actor, tech)
                elif kind == "repaired":
                    up_m = conn.prepareStatement("UPDATE maintenance_tickets SET status = 'repaired', note = ? WHERE id = ?")
                    up_m.setString(1, val)
                    up_m.setString(2, mt_id)
                    up_m.executeUpdate()
                    up_m.close()

                    up_i = conn.prepareStatement("UPDATE items SET repair_qty = repair_qty - ?, avail_qty = avail_qty + ? WHERE code = ?")
                    up_i.setInt(1, qty)
                    up_i.setInt(2, qty)
                    up_i.setString(3, code)
                    up_i.executeUpdate()
                    up_i.close()
                    add_tx(conn, "Repair completed", code, "Under repair -%d, available +%d" % (qty, qty), mt_id, actor, val)
                elif kind == "off":
                    up_m = conn.prepareStatement("UPDATE maintenance_tickets SET status = 'written-off', note = ? WHERE id = ?")
                    up_m.setString(1, val)
                    up_m.setString(2, mt_id)
                    up_m.executeUpdate()
                    up_m.close()

                    up_i = conn.prepareStatement("UPDATE items SET repair_qty = repair_qty - ?, total_qty = total_qty - ? WHERE code = ?")
                    up_i.setInt(1, qty)
                    up_i.setInt(2, qty)
                    up_i.setString(3, code)
                    up_i.executeUpdate()
                    up_i.close()
                    add_tx(conn, "Repair written off", code, "Under repair -%d, total -%d" % (qty, qty), mt_id, actor, val)

                conn.commit()
                send_json(exchange, 200, {"state": fetch_full_state(conn)})
                return

            conn.rollback()
            send_json(exchange, 404, {"error": "Endpoint not found"})
        except Exception as ex:
            try:
                conn.rollback()
            except Exception:
                pass
            send_json(exchange, 500, {"error": str(ex)})
        finally:
            try:
                conn.close()
            except Exception:
                pass

server = HttpServer.create(InetSocketAddress("0.0.0.0", 8000), 0)
server.createContext("/", StaticHandler())
server.createContext("/api", ApiHandler())
server.setExecutor(None)
print("Jython FAMO API running on http://localhost:8000")
server.start()