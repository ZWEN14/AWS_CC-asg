const Supplier = require("../models/supplier.model.js");


const {body, validationResult} = require("express-validator");


exports.create = [

    // Validate required fields and trim submitted values. Mustache escapes displayed values.
    body('name', 'The student name is required').trim().isLength({min: 1}),
    body('address', 'The student address is required').trim().isLength({min: 1}),
    body('city', 'The student city is required').trim().isLength({min: 1}),
    body('state', 'The student state is required').trim().isLength({min: 1}),
    body('email', 'Enter a valid email address').trim().isEmail(),
    body('phone', 'Phone number should be 10 digit number plus optional country code').trim().isMobilePhone(),

    // Process request after validation and sanitization.
    (req, res, next) => {

        // Extract the validation errors from a request.
        const errors = validationResult(req);

        // Preserve submitted values when redisplaying a validation error.
        const supplier = new Supplier(req.body);

        if (!errors.isEmpty()) {
            // There are errors. Render the form again with sanitized values/error messages.
            res.status(400).render('supplier-add', {supplier: supplier, errors: errors.array()});
        } else {
            // Data from form is valid., save to db
            Supplier.create(supplier, (err, data) => {
                if (err)
                    res.status(500).render("500", {message: `Error occurred while creating the Student.`});
                else res.redirect("/students?status=added");
            });
        }
    }
];

exports.findAll = (req, res) => {
    Supplier.getAll((err, data) => {
        if (err)
            res.status(500).render("500", {message: "There was a problem retrieving the list of students"});
        else {
            const messages = {
                added: "Student added successfully.",
                updated: "Student updated successfully.",
                deleted: "Student deleted successfully."
            };
            const status = req.query.status;
            const message = typeof status === "string" && Object.prototype.hasOwnProperty.call(messages, status)
                ? messages[status] : null;
            res.render("supplier-list-all", {students: data, message: message});
        }
    });
};

exports.findOne = (req, res) => {
    Supplier.findById(req.params.id, (err, data) => {
        if (err) {
            if (err.kind === "not_found") {
                res.status(404).send({
                    message: `Not found Student with id ${req.params.id}.`
                });
            } else {
                res.status(500).render("500", {message: `Error retrieving student with id ${req.params.id}`});
            }
        } else res.render("supplier-update", {supplier: data});
    });
};


exports.update = [

    // Validate required fields and trim submitted values. Mustache escapes displayed values.
    body('name', 'The student name is required').trim().isLength({min: 1}),
    body('address', 'The student address is required').trim().isLength({min: 1}),
    body('city', 'The student city is required').trim().isLength({min: 1}),
    body('state', 'The student state is required').trim().isLength({min: 1}),
    body('email', 'Enter a valid email address').trim().isEmail(),
    body('phone', 'Phone number should be 10 digit number plus optional country code').trim().isMobilePhone(),

    // Process request after validation and sanitization.
    (req, res, next) => {

        // Extract the validation errors from a request.
        const errors = validationResult(req);

        // Preserve submitted values when redisplaying a validation error.
        const supplier = new Supplier(req.body);

        if (!errors.isEmpty()) {
            // There are errors. Render the form again with sanitized values/error messages.
            res.status(400).render('supplier-update', {supplier: supplier, errors: errors.array()});
        } else {
            // Data from form is valid., save to db
            Supplier.updateById(
                req.body.id,
                supplier,
                (err, data) => {
                    if (err) {
                        if (err.kind === "not_found") {
                            res.status(404).send({
                                message: `Student with id ${req.body.id} Not found.`
                            });
                        } else {
                            res.status(500).render("500", {message: `Error updating Student with id ${req.body.id}`});
                        }
                    } else res.redirect("/students?status=updated");
                }
            );
        }
    }
];

exports.remove = (req, res) => {
    Supplier.delete(req.params.id, (err, data) => {
        if (err) {
            if (err.kind === "not_found") {
                res.status(404).send({
                    message: `Not found Student with id ${req.params.id}.`
                });
            } else {
                res.status(500).render("500", {message: `Could not delete Student with id ${req.params.id}`});
            }
        } else res.redirect("/students?status=deleted");
    });
};

exports.removeAll = (req, res) => {
    Supplier.removeAll((err, data) => {
        if (err)
            res.status(500).render("500", {message: `Some error occurred while removing all students.`});
        else res.send({message: `All students were deleted successfully!`});
    });
};