"use strict";

// Use native browser validation and also reject whitespace-only required fields.
document.querySelectorAll("form input[required]").forEach(function (input) {
    function validateRequired() {
        input.setCustomValidity(input.value && !input.value.trim()
            ? "Please enter a value, not just spaces." : "");
    }
    input.addEventListener("input", validateRequired);
    validateRequired();
});

// Search and sort rendered rows only. These controls never change database records.
const search = document.getElementById("student-search");
if (search) {
    const rows = Array.from(document.querySelectorAll("[data-student-row]"));
    const empty = document.getElementById("student-no-results");
    const status = document.getElementById("student-search-status");
    const sort = document.getElementById("student-sort");
    const clear = document.getElementById("student-search-clear");
    const originalOrder = new Map(rows.map(function (row, index) { return [row, index]; }));
    const nameComparer = new Intl.Collator(undefined, {sensitivity: "base", numeric: true});

    function sortStudents() {
        if (!sort || !empty) return;
        const direction = sort.value;
        const ordered = rows.slice().sort(function (a, b) {
            if (direction === "original") return originalOrder.get(a) - originalOrder.get(b);
            const comparison = nameComparer.compare(
                a.querySelector("[data-search-field]").textContent.trim(),
                b.querySelector("[data-search-field]").textContent.trim()
            );
            return direction === "name-desc" ? -comparison : comparison;
        });
        ordered.forEach(function (row) { empty.parentNode.insertBefore(row, empty); });
    }

    function filterStudents() {
        const query = search.value.trim().toLowerCase();
        let matches = 0;
        rows.forEach(function (row) {
            const matched = Array.from(row.querySelectorAll("[data-search-field]"))
                .some(function (cell) {
                    return cell.textContent.toLowerCase().includes(query);
                });
            row.hidden = !matched;
            if (matched) matches += 1;
        });
        empty.hidden = matches > 0;
        empty.cells[0].textContent = rows.length
            ? "No students match your search." : "No students have been added yet.";
        status.textContent = "Showing " + matches + " of " + rows.length + " students.";
        if (clear) clear.disabled = query.length === 0;
    }
    search.addEventListener("input", filterStudents);
    if (sort) sort.addEventListener("change", sortStudents);
    if (clear) clear.addEventListener("click", function () {
        search.value = "";
        filterStudents();
        search.focus();
    });
    sortStudents();
    filterStudents();
}
