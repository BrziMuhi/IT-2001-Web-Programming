function errorMessage(xhr) {
    return xhr.responseJSON?.error || "Unable to reach Verdant. Please try again.";
}

function loadRecipe() {
    const button = $("#recipe-next").prop("disabled", true);
    const status = $("#recipe-status").text("Finding a recipe…");
    const details = $("#recipe-details").prop("open", false).prop("hidden", true);
    const photo = $("#recipe-photo").prop("hidden", true);
    $("#recipe-name").text("Recipe inspiration");
    RestaurantService.recipe().done(function (recipe) {
        $("#recipe-name").text(recipe.name);
        status.text(recipe.cuisine ? recipe.cuisine + " cuisine" : "");
        if (recipe.image.startsWith("https://www.themealdb.com/")) {
            photo.prop("hidden", false);
            photo.find("img").on("error", () => photo.prop("hidden", true))
                .attr({ src: recipe.image, alt: recipe.name });
        }
        const list = details.find("ul").empty();
        recipe.ingredients.forEach(item => $("<li>").text(item).appendTo(list));
        details.find(".recipe-steps").text(recipe.instructions);
        details.prop("hidden", false);
        button.text("Try another recipe");
    }).fail(function (xhr) {
        status.text(errorMessage(xhr));
        button.text("Try again");
    }).always(() => button.prop("disabled", false));
}

$(document).on("click", "#recipe-next", loadRecipe);

function loadMenu() {
    const cards = $("#menu-cards").text("Loading menu…");
    RestaurantService.menu().done(function (categories, items) {
        cards.empty();
        categories[0].forEach(function (category) {
            const dishes = items[0].filter(item => item.category_id == category.id);
            if (!dishes.length) return;
            const card = $($("#menu-card").html());
            card.find("h3").text(category.name);
            card.find("p").text(category.description || "");
            dishes.forEach(function (dish) {
                const row = $("<li>").appendTo(card.find("ul"));
                const image = (dish.image_url || "").trim();
                if (/^(https?:\/\/|assets\/img\/)/i.test(image)) {
                    $("<img class='rounded object-fit-cover' width='56' height='56' alt=''>")
                        .one("error", function () { $(this).remove(); })
                        .attr("src", image).appendTo(row);
                }
                $("<span>").text(dish.name + " · " + Number(dish.price).toFixed(2) + " KM").appendTo(row);
            });
            cards.append(card);
        });
        if (!cards.children().length) cards.text("No dishes available today.");
    }).fail(xhr => cards.text(errorMessage(xhr)));
}

function loadBookings() {
    const user = Auth.user;
    const list = $("#booking-list").empty();
    RestaurantService.bookings().done(function (rows) {
        if (user !== Auth.user) return;
        list.html("<h4>My reservations</h4>");
        if (!rows.length) list.append("No reservations yet.");
        rows.forEach(function (row) {
            const line = $("<div class='border-bottom py-3'>").appendTo(list);
            $("<div>").text(row.reservation_date + " · " + row.reservation_time.slice(0, 5) +
                " · Guests: " + row.guests + " · " + row.status).appendTo(line);
            if (["confirmed", "pending"].includes(row.status)) {
                $("<button class='btn btn-outline-danger btn-sm mt-2'>Cancel reservation</button>")
                    .appendTo(line).on("click", function () {
                        if (!confirm("Cancel this reservation?")) return;
                        RestaurantService.cancel(row.id).done(loadBookings).fail(xhr => alert(errorMessage(xhr)));
                    });
            }
        });
    }).fail(xhr => list.text(errorMessage(xhr)));
}

function loadReservations() {
    const user = Auth.user;
    const details = $("#customer-details").empty();
    $("#reservation-form").prop("hidden", !user);
    $("#booking-list, #reservation-form [role=status]").empty();
    if (user) {
        details.text(user.first_name + " " + user.last_name + " · " + user.email);
        loadBookings();
    } else {
        details.html('<a href="#login">Log in</a> or <a href="#registration">register</a> to book a table.');
    }
    if (user) updateSeating();
}

function seatingAdvice(day) {
    const high = day.temperature_max;
    const chance = day.precipitation_probability;
    if (!Number.isFinite(high) || !Number.isFinite(chance) || !Number.isInteger(day.weather_code)) {
        return "There isn’t enough forecast data to recommend seating.";
    }
    if (![0, 1, 2].includes(day.weather_code) || chance >= 40) return "We recommend indoor seating.";
    if (high < 18 || high > 28) return "We recommend indoor seating.";
    return "We recommend outdoor seating.";
}

let forecastRequest;

function updateSeating() {
    const weather = $("#weather");
    const date = $("#booking-date").val();
    if (!date) {
        weather.text("Choose a date for a seating recommendation.");
        return;
    }
    weather.text("Checking the Vitez forecast…");
    if (!forecastRequest) {
        forecastRequest = RestaurantService.weather();
        forecastRequest.always(() => { forecastRequest = null; });
    }
    forecastRequest.done(function (forecast) {
        if ($("#booking-date").val() !== date) return;
        const day = forecast.days.find(item => item.date === date);
        if (!day) {
            weather.text("No forecast for this date. You can still book a table.");
            return;
        }
        weather.empty();
        $("<strong>").text(seatingAdvice(day)).appendTo(weather);
        $("<div>").text("Vitez · " + date + " · " + day.description).appendTo(weather);
        const details = [];
        if (Number.isFinite(day.temperature_max)) details.push("Daily high " + day.temperature_max + " °C");
        if (Number.isFinite(day.precipitation_probability)) details.push("Precipitation chance up to " + day.precipitation_probability + "%");
        $("<div>").text(details.join(" · ")).appendTo(weather);
        $("<small>").text("Daily forecast by Open-Meteo. Add your seating preference under Special Requests.").appendTo(weather);
    }).fail(function () {
        if ($("#booking-date").val() === date) weather.text("Weather unavailable. You can still book a table.");
    });
}

$(document).on("change", "#booking-date", updateSeating);

$(document).on("submit", "#reservation-form, #contact-form", function (event) {
    event.preventDefault();
    const booking = this.id === "reservation-form";
    const data = Object.fromEntries(new FormData(this));
    const message = $(this).find("[role=status]").text("Sending…");
    const button = $(this).find("button").prop("disabled", true);
    const request = booking ? RestaurantService.book(data) : RestaurantService.contact(data);
    request.done(() => {
        this.reset();
        message.text(booking ? "Reservation submitted for confirmation." : "Your message has been sent.");
        if (booking && Auth.user) {
            updateSeating();
            loadBookings();
        }
    }).fail(xhr => message.text(errorMessage(xhr))).always(() => button.prop("disabled", false));
});
