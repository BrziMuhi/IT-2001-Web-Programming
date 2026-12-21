const RestaurantService = {
    recipe() {
        return RestClient.get("meals/random");
    },

    menu() {
        return $.when(RestClient.get("categories"), RestClient.get("menu-items?available=1"));
    },

    bookings() {
        return RestClient.get("users/" + Auth.user.id + "/reservations");
    },

    book(data) {
        data.user_id = Auth.user.id;
        return RestClient.post("reservations", data);
    },

    cancel(id) {
        return RestClient.put("reservations/" + id + "/cancel", null);
    },

    weather() {
        return RestClient.get("weather/forecast?city=Vitez&days=16");
    },

    contact(data) {
        if (data.phone) data.message += "\nPhone: " + data.phone;
        delete data.phone;
        return RestClient.post("contact-messages", data);
    }
};
