const Auth = {
    user: null,

    update(user) {
        this.user = user;
        $('header a[href="#login"], header a[href="#registration"], footer a[href="#login"], footer a[href="#registration"]').parent().prop("hidden", !!user);
        $("#logout-link").parent().prop("hidden", !user);
        $("#logout-link").text(user ? "Logout (" + user.first_name + ")" : "");
        $("#admin-link").parent().prop("hidden", user?.role !== "admin");
    },

    restore() {
        if (!sessionStorage.getItem("verdant_token")) {
            this.update(null);
            return Promise.resolve();
        }
        return RestClient.get("auth/me").done(user => this.update(user));
    },

    submit(form, path) {
        const data = Object.fromEntries(new FormData(form));
        const button = $(form).find("button").prop("disabled", true);
        const message = $(form).find("[role=alert]").text("");
        RestClient.post(path, data).done(result => {
            sessionStorage.setItem("verdant_token", result.token);
            this.update(result.user);
            form.reset();
            location.hash = result.user.role === "admin" ? "#admin" : "#reservations";
        }).fail(xhr => {
            message.text(xhr.responseJSON?.error || "Unable to reach Verdant. Please try again.");
        }).always(() => button.prop("disabled", false));
    },

    logout() {
        sessionStorage.removeItem("verdant_token");
        this.update(null);
        $("#admin, #booking-list, #customer-details").empty();
        $("form").each(function () { this.reset(); });
        location.hash = "#login";
    }
};
