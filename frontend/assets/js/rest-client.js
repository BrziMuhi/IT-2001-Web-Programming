const RestClient = {
    request(method, path, data) {
        const token = sessionStorage.getItem("verdant_token");
        return $.ajax({
            url: "../backend/" + path,
            method: method,
            contentType: "application/json",
            dataType: "json",
            data: data === null ? null : JSON.stringify(data),
            headers: token ? { Authorization: "Bearer " + token } : {},
            timeout: 15000
        }).fail(function (xhr) {
            if (xhr.status === 401 && path !== "auth/login" &&
                token === sessionStorage.getItem("verdant_token")) {
                Auth.logout();
                alert("Please log in again.");
            } else if (xhr.status === 403) {
                alert(xhr.responseJSON?.error || "You do not have permission to do this.");
            }
        });
    },

    get(path) {
        return this.request("GET", path, null);
    },

    post(path, data) {
        return this.request("POST", path, data);
    },

    put(path, data) {
        return this.request("PUT", path, data);
    },

    delete(path) {
        return this.request("DELETE", path, null);
    }
};
