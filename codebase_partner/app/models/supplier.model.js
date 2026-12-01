const mysql = require("mysql2");
const dbConfig = require("../config/config");

// Keep one shared pool per application instance.
// The pool is created lazily so the existing asynchronous Secrets Manager
// configuration has time to populate dbConfig before the first DB request.
let dbPool = null;

const getDbPool = () => {
    // Do not permanently create a pool with empty configuration values.
    // If Secrets Manager has not populated the config yet, the next request
    // can retry after the values become available.
    if (
        !dbConfig.APP_DB_HOST ||
        !dbConfig.APP_DB_USER ||
        !dbConfig.APP_DB_NAME
    ) {
        return null;
    }

    if (!dbPool) {
        dbPool = mysql.createPool({
            host: dbConfig.APP_DB_HOST,
            user: dbConfig.APP_DB_USER,
            password: dbConfig.APP_DB_PASSWORD,
            database: dbConfig.APP_DB_NAME,
            waitForConnections: true,
            connectionLimit: 5,
            queueLimit: 0
        });
    }

    return dbPool;
};

// Constructor
const Supplier = function (supplier) {
    this.id = supplier.id;
    this.name = supplier.name;
    this.address = supplier.address;
    this.city = supplier.city;
    this.state = supplier.state;
    this.email = supplier.email;
    this.phone = supplier.phone;
};

// Run a query through the shared pool.
// pool.query() automatically checks out a connection and releases it
// back to the pool when the query completes.
Supplier.query = (sql, values, result) => {
    const pool = getDbPool();

    if (!pool) {
        const error = new Error("Database configuration is not ready.");
        console.log("error: ", error);
        result(error, null);
        return;
    }

    pool.query(sql, values, (err, res) => {
        if (err) {
            console.log("error: ", err);
            result(err, null);
            return;
        }

        result(null, res);
    });
};

Supplier.create = (newSupplier, result) => {
    Supplier.query(
        "INSERT INTO students SET ?",
        newSupplier,
        (err, res) => {
            if (err) {
                result(err, null);
                return;
            }

            console.log("created supplier: ", {
                id: res.insertId,
                ...newSupplier
            });

            result(null, {
                id: res.insertId,
                ...newSupplier
            });
        }
    );
};

Supplier.getAll = result => {
    Supplier.query(
        "SELECT * FROM students",
        [],
        (err, res) => {
            if (err) {
                result(err, null);
                return;
            }

            console.log("Students: ", res);
            result(null, res);
        }
    );
};

Supplier.findById = (supplierId, result) => {
    Supplier.query(
        "SELECT * FROM students WHERE id = ?",
        [supplierId],
        (err, res) => {
            if (err) {
                result(err, null);
                return;
            }

            if (res.length) {
                console.log("found supplier: ", res[0]);
                result(null, res[0]);
                return;
            }

            result({ kind: "not_found" }, null);
        }
    );
};

Supplier.updateById = (id, supplier, result) => {
    Supplier.query(
        "UPDATE students SET name = ?, city = ?, address = ?, email = ?, phone = ?, state = ? WHERE id = ?",
        [
            supplier.name,
            supplier.city,
            supplier.address,
            supplier.email,
            supplier.phone,
            supplier.state,
            id
        ],
        (err, res) => {
            if (err) {
                result(err, null);
                return;
            }

            if (res.affectedRows === 0) {
                result({ kind: "not_found" }, null);
                return;
            }

            console.log("updated supplier: ", {
                id: id,
                ...supplier
            });

            result(null, {
                id: id,
                ...supplier
            });
        }
    );
};

Supplier.delete = (id, result) => {
    Supplier.query(
        "DELETE FROM students WHERE id = ?",
        [id],
        (err, res) => {
            if (err) {
                result(err, null);
                return;
            }

            if (res.affectedRows === 0) {
                result({ kind: "not_found" }, null);
                return;
            }

            console.log("deleted student with id: ", id);
            result(null, res);
        }
    );
};

Supplier.removeAll = result => {
    Supplier.query(
        "DELETE FROM students",
        [],
        (err, res) => {
            if (err) {
                result(err, null);
                return;
            }

            console.log(`deleted ${res.affectedRows} students`);
            result(null, res);
        }
    );
};

module.exports = Supplier;