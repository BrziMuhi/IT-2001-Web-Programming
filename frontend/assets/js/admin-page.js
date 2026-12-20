const adminFields = {
    reservations: ["user_id", "reservation_date", "reservation_time", "guests", "special_requests", "table_id", "status"],
    categories: ["name", "description"],
    "menu-items": ["name", "category_id", "price", "description", "image_url", "is_available"],
    tables: ["table_number", "capacity", "is_active"],
    users: ["first_name", "last_name", "email", "phone", "role", "password"],
    "contact-messages": ["name", "email", "subject", "message", "user_id"]
};

function fieldLabel(name) {
    return name[0].toUpperCase() + name.slice(1).replace(/[_-]/g, " ");
}

function loadAdmin() {
    const page = $("#admin").empty();
    if (Auth.user?.role !== "admin") {
        location.hash = Auth.user ? "#home" : "#login";
        return;
    }
    const container = $("<div class='container'>").appendTo(page);
    container.append("<h2>Restaurant administration</h2>");
    const tabs = $("<div class='d-flex flex-wrap gap-2 my-4'>").appendTo(container);
    const panel = $("<div>").appendTo(container);
    Object.keys(adminFields).forEach(function (path) {
        $("<button class='btn btn-outline-success'>").text(fieldLabel(path)).appendTo(tabs)
            .on("click", function () {
                tabs.children().removeClass("active");
                $(this).addClass("active");
                adminList(panel, path);
            });
    });
    tabs.children().first().trigger("click");
}

function adminList(panel, path) {
    const content = $("<div>").text("Loading…").appendTo(panel.empty());
    RestClient.get(path).done(function (rows) {
        content.empty();
        $("<button class='btn btn-success mb-3'>Add new</button>").appendTo(content)
            .on("click", () => adminForm(panel, path, {}));
        if (!rows.length) {
            content.append("<p>No records yet.</p>");
            return;
        }
        const table = $("<table class='table align-middle'>").appendTo(
            $("<div class='table-responsive'>").appendTo(content));
        const head = $("<tr>").appendTo($("<thead>").appendTo(table));
        const fields = ["id", ...adminFields[path]].filter(field => field !== "password");
        fields.forEach(field => $("<th>").text(fieldLabel(field)).appendTo(head));
        head.append("<th>Actions</th>");
        const body = $("<tbody>").appendTo(table);
        rows.forEach(function (row) {
            const line = $("<tr>").appendTo(body);
            fields.forEach(function (field) {
                let value = row[field] ?? "—";
                if (field.startsWith("is_")) value = Number(value) ? "Yes" : "No";
                $("<td>").text(value).appendTo(line);
            });
            const actions = $("<td>").appendTo(line);
            $("<button class='btn btn-sm btn-outline-success'>Edit</button>").appendTo(actions)
                .on("click", () => adminForm(panel, path, row));
            if (path === "users" && row.id == Auth.user?.id) return;
            $("<button class='btn btn-sm btn-outline-danger'>Delete</button>").appendTo(actions)
                .on("click", function () {
                    const warning = path === "users" ? " This also deletes their reservations." : "";
                    if (!confirm("Delete record #" + row.id + "?" + warning)) return;
                    RestClient.delete(path + "/" + row.id).done(() => adminList(panel, path))
                        .fail(xhr => alert(errorMessage(xhr)));
                });
        });
    }).fail(xhr => content.text(errorMessage(xhr)));
}

function adminForm(panel, path, row) {
    const form = $("<form class='row g-3' method='post'>").appendTo(panel.empty());
    const types = { password: "password", email: "email", reservation_date: "date",
        reservation_time: "time", guests: "number", price: "number", capacity: "number", table_number: "number" };
    const choices = { role: ["user", "admin"], status: ["pending", "confirmed", "cancelled", "completed"],
        is_available: ["1", "0"], is_active: ["1", "0"] };
    const related = { user_id: "users", category_id: "categories", table_id: "tables" };
    const optional = ["phone", "description", "image_url", "special_requests", "table_id"];
    if (row.id) optional.push("password");
    if (path === "contact-messages") optional.push("user_id");
    const message = $("<p role='alert' class='text-danger'>");
    const lookups = [];
    adminFields[path].forEach(function (field) {
        if (!row.id && ["status", "table_id"].includes(field)) return;
        if (!row.id && path === "contact-messages" && field === "user_id") return;
        const label = $("<label class='col-md-6'>").text(fieldLabel(field) +
            (optional.includes(field) ? " (optional)" : "")).appendTo(form);
        let input;
        if (related[field] || choices[field]) {
            input = $("<select class='form-select'>");
            if (related[field]) {
                input.append(new Option("Select…", ""));
                const lookup = RestClient.get(related[field]);
                lookups.push(lookup);
                lookup.done(function (records) {
                    records.forEach(function (item) {
                        const text = item.email || item.name || "Table " + item.table_number;
                        input.append(new Option(text, item.id));
                    });
                    input.val(row[field] ?? "");
                }).fail(xhr => message.text(errorMessage(xhr)));
            } else {
                choices[field].forEach(function (value) {
                    const text = field.startsWith("is_") ? (value === "1" ? "Yes" : "No") : value;
                    input.append(new Option(text, value));
                });
            }
        } else if (["message", "special_requests", "description"].includes(field)) {
            input = $("<textarea class='form-control'>");
        } else {
            input = $("<input class='form-control'>").attr("type", types[field] || "text");
            if (field === "price") input.attr("step", "0.01");
        }
        input.attr("name", field).prop("required", !optional.includes(field)).appendTo(label);
        if (row[field] != null) input.val(row[field]);
    });
    form.append(message);
    const buttons = $("<div class='d-flex gap-2'>").appendTo(form);
    const save = $("<button class='btn btn-success'>Save</button>").appendTo(buttons);
    save.prop("disabled", true);
    $.when(...lookups).done(() => save.prop("disabled", false));
    $("<button type='button' class='btn btn-outline-secondary'>Cancel</button>").appendTo(buttons)
        .on("click", () => adminList(panel, path));
    form.on("submit", function (event) {
        event.preventDefault();
        save.prop("disabled", true);
        const data = Object.fromEntries(new FormData(this));
        const request = row.id ? RestClient.put(path + "/" + row.id, data) : RestClient.post(path, data);
        request.done(function () {
            if (path === "users" && row.id == Auth.user?.id) location.reload();
            else adminList(panel, path);
        }).fail(xhr => message.text(errorMessage(xhr))).always(() => save.prop("disabled", false));
    });
}
