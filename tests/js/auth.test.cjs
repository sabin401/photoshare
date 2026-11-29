const test = require("node:test");
const assert = require("node:assert/strict");
const { setup } = require("./setup.cjs");

test("Authentication API endpoint is correct", () => {
    const { requests } = setup();

    assert.equal(requests[0].method, "GET");
    assert.equal(requests[0].url, "/api/auth-state");
});

test("Logged-in user state", () => {
    const { requests, stores } = setup();

    requests[0].respond(200, {
        loggedIn: true,
        user: { id: 1, username: "test" }
    });

    assert.equal(stores.auth.loggedIn, true);
    assert.equal(stores.auth.user.username, "test");
});

test("Logged-out user state", () => {
    const { requests, stores } = setup();

    requests[0].respond(200, {
        loggedIn: false,
        user: null
    });

    assert.equal(stores.auth.loggedIn, false);
    assert.equal(stores.auth.user, null);
});

test("CSRF and authorization headers", () => {
    const { requests } = setup();

    assert.equal(
        requests[0].headers["X-CSRF-TOKEN"],
        "test-csrf"
    );

    assert.equal(
        requests[0].headers.Authorization,
        "Bearer test-api"
    );
});

test("Network error handling", () => {
    const { context, requests } = setup();

    context.sendRequest("GET", "/test", null,
        (status, response) => {
            assert.equal(status, 0);

            assert.equal(
                response.message,
                "Network connection failed."
            );
        }
    );

    requests.at(-1).onerror();
});

test("Invalid JSON response handling", () => {
    const { context, requests } = setup();

    context.sendRequest("GET", "/test", null,
        (status, response) => {
            assert.equal(
                response.message,
                "Unexpected server response."
            );
        }
    );

    const request = requests.at(-1);

    request.status = 500;
    request.responseText = "Invalid JSON";
    request.onload();
});