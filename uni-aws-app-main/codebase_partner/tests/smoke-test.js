"use strict";

// Test-only model replacement: this script never imports the real MySQL/AWS code.
if (process.env.STUDENT_APP_TEST_SERVER === "1") {
    let rows = [
        {id: 1, name: "Aisha Tan", address: "10 Main Road", city: "Kuala Lumpur", state: "KL", email: "aisha@example.com", phone: "+60123456789"},
        {id: 2, name: "Daniel Lim", address: "20 Coast Road", city: "George Town", state: "Penang", email: "daniel@example.com", phone: "+60129876543"}
    ];
    let nextId = 3;
    function Supplier(value) { Object.assign(this, value); }
    Supplier.getAll = cb => cb(null, rows);
    Supplier.findById = (id, cb) => {
        const row = rows.find(row => String(row.id) === String(id));
        cb(row ? null : {kind: "not_found"}, row);
    };
    Supplier.create = (value, cb) => {
        if (value.name === "Database error") return cb(new Error("Simulated database error"));
        const row = {...value, id: nextId++};
        rows.push(row);
        cb(null, row);
    };
    Supplier.updateById = (id, value, cb) => {
        if (value.name === "Database error") return cb(new Error("Simulated database error"));
        const index = rows.findIndex(row => String(row.id) === String(id));
        if (index < 0) return cb({kind: "not_found"});
        rows[index] = {...value, id: rows[index].id};
        cb(null, rows[index]);
    };
    Supplier.delete = (id, cb) => {
        if (String(id) === "500") return cb(new Error("Simulated database error"));
        const index = rows.findIndex(row => String(row.id) === String(id));
        if (index < 0) return cb({kind: "not_found"});
        rows.splice(index, 1);
        cb(null, {});
    };
    const modelPath = require.resolve("../app/models/supplier.model.js");
    require.cache[modelPath] = {id: modelPath, filename: modelPath, loaded: true, exports: Supplier};
    process.chdir(require("node:path").resolve(__dirname, ".."));
    require("../index.js");
} else {
    const assert = require("node:assert/strict");
    const {spawn} = require("node:child_process");
    const port = process.env.TEST_PORT || "3081";
    const base = "http://127.0.0.1:" + port;
    const server = spawn(process.execPath, [__filename], {
        cwd: require("node:path").resolve(__dirname, ".."),
        env: {...process.env, STUDENT_APP_TEST_SERVER: "1", APP_PORT: port},
        stdio: ["ignore", "pipe", "inherit"]
    });
    server.stdout.pipe(process.stdout);
    const valid = {name: "O'Neil & Co", address: "30 Test Street", city: "Ipoh", state: "Perak", email: "test@example.com", phone: "+60123456789"};
    async function post(path, body) {
        return fetch(base + path, {method: "POST", redirect: "manual", body: new URLSearchParams(body)});
    }
    async function run() {
        await new Promise((resolve, reject) => {
            const timer = setTimeout(() => reject(new Error("Test server did not start")), 10000);
            server.stdout.on("data", data => {
                if (String(data).includes("Server is running")) {clearTimeout(timer); resolve();}
            });
            server.once("error", err => {clearTimeout(timer); reject(err);});
            server.once("exit", code => {clearTimeout(timer); reject(new Error("Test server exited: " + code));});
        });
        let response = await fetch(base + "/students");
        assert.equal(response.status, 200);
        const original = await response.text();
        assert.match(original, /Aisha Tan/);
        assert.match(original, /Daniel Lim/);
        assert.match(original, /student-search/);
        for (const field of Object.keys(valid)) {
            for (const invalid of ["", "   "]) {
                response = await post("/supplier-add", {...valid, [field]: invalid});
                assert.equal(response.status, 400, field + " must reject blanks");
                response = await post("/supplier-update", {...valid, id: "1", [field]: invalid});
                assert.equal(response.status, 400, field + " must reject blanks on update");
                const html = await response.text();
                assert.match(html, /name="id" value="1"/);
            }
        }
        for (const path of ["/supplier-add", "/supplier-update"]) {
            response = await post(path, {...valid, id: "1", email: "invalid-email"});
            assert.equal(response.status, 400);
            assert.match(await response.text(), /Enter a valid email address/);
        }
        assert.equal(await (await fetch(base + "/students")).text(), original, "Invalid requests must not modify records");
        response = await post("/supplier-add", valid);
        assert.equal(response.status, 302);
        assert.equal(response.headers.get("location"), "/students?status=added");
        assert.match(await (await fetch(base + response.headers.get("location"))).text(), /Student added successfully/);
        let html = await (await fetch(base + "/supplier-update/3")).text();
        assert.match(html, /value="O&#39;Neil &amp; Co"/);
        assert.doesNotMatch(html, /O&amp;#/);
        response = await post("/supplier-update", {...valid, id: "3", name: "Updated Student"});
        assert.equal(response.headers.get("location"), "/students?status=updated");
        assert.match(await (await fetch(base + response.headers.get("location"))).text(), /Student updated successfully/);
        assert.match(await (await fetch(base + "/students")).text(), /Updated Student/);
        response = await post("/supplier-remove/3", {});
        assert.equal(response.headers.get("location"), "/students?status=deleted");
        assert.match(await (await fetch(base + response.headers.get("location"))).text(), /Student deleted successfully/);
        assert.doesNotMatch(await (await fetch(base + "/students")).text(), /Updated Student/);
        for (const path of ["/supplier-add", "/supplier-update"]) {
            response = await post(path, {...valid, id: "1", name: "Database error"});
            assert.equal(response.status, 500);
            assert.match(await response.text(), /alert-danger/);
        }
        response = await post("/supplier-remove/500", {});
        assert.equal(response.status, 500);
        assert.match(await response.text(), /Could not delete Student with id 500/);
        assert.equal((await post("/supplier-remove/999", {})).status, 404);
        assert.equal((await post("/supplier-update", {...valid, id: "999"})).status, 404);
        assert.equal((await fetch(base + "/supplier-update/999")).status, 404);
        html = await (await fetch(base + "/students?status=toString")).text();
        assert.doesNotMatch(html, /alert-success/);
        html = await (await fetch(base + "/students")).text();
        assert.match(html, /Aisha Tan/);
        assert.match(html, /Daniel Lim/);
        assert.equal(html, original, "Intentional test CRUD must leave initial fixture records unchanged");
        assert.equal((await fetch(base + "/")).status, 200);
        assert.equal((await fetch(base + "/js/students.js")).status, 200);
        console.log("PASS: HTTP CRUD, invalid input, feedback, missing records, unchanged fixture records; port " + port);
    }
    run().catch(error => {console.error(error); process.exitCode = 1;}).finally(() => server.kill());
}
