
$(document).ready(function () {
    var app = $.spapp({
        defaultView: "#home",
        templateDir: "views/"
    });

    app.route({ view: "home", onCreate: loadRecipe });
    app.route({ view: "menu", onReady: loadMenu });
    app.route({ view: "reservations", onReady: loadReservations });
    app.route({ view: "admin", onReady: loadAdmin });

    $(document).on("submit", "#login-form, #registration-form", function (event) {
        event.preventDefault();
        Auth.submit(this, this.id === "login-form" ? "auth/login" : "auth/register");
    });
    $("#logout-link").on("click", function (event) {
        event.preventDefault();
        Auth.logout();
    });

    function navigate() {
        window.scrollTo(0, 0);
        $("#navmenu a").removeClass("active").filter(function () {
            return this.hash === location.hash;
        }).addClass("active");
        if (Auth.user && ["#login", "#registration"].includes(location.hash)) {
            location.hash = "#reservations";
        }
    }

    window.addEventListener("hashchange", navigate);
    Auth.restore().then(start, start);
    function start() {
        navigate();
        app.run();
    }
});
