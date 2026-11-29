const test = require("node:test");
const assert = require("node:assert/strict");
const { setup } = require("./setup.cjs");

const views = [
    ["Homepage", "/api/images/latest"],
    ["Dashboard", "/api/images/mine"],
    ["Community", "/api/images/others"]
];

for (const [view, endpoint] of views) {

    test(view + " loads images", () => {
        const { components, requests } = setup();

        const gallery = components.gallery(endpoint);

        gallery.loadImages();

        assert.equal(gallery.loading, true);
        assert.equal(requests.at(-1).url, endpoint);

        requests.at(-1).respond(200, [
            { id: 1, title: "Test Image" }
        ]);

        assert.equal(gallery.loading, false);
        assert.equal(gallery.images.length, 1);
        assert.equal(
            gallery.images[0].title,
            "Test Image"
        );
    });
}

test("Gallery handles failed requests", () => {
    const { components, requests } = setup();

    const gallery = components.gallery("/api/images/mine");

    gallery.loadImages();

    requests.at(-1).respond(500, {});

    assert.equal(gallery.loading, false);
    assert.equal(gallery.success, false);
    assert.equal(
        gallery.message,
        "Unable to load images."
    );
});

test("Dashboard deletes an image successfully", () => {
    const { components, requests } = setup();

    const gallery = components.gallery("/api/images/mine");

    const image = {
        id: 1,
        delete_url: "/api/images/1"
    };

    gallery.images = [image];

    gallery.deleteImage(image);

    assert.equal(requests.at(-1).method, "DELETE");

    requests.at(-1).respond(200, {
        message: "Image deleted successfully."
    });

    assert.equal(gallery.images.length, 0);
    assert.equal(gallery.success, true);
});

test("Cancelled deletion sends no request", () => {
    const { context, components, requests } = setup();

    context.confirm = () => false;

    const gallery = components.gallery("/api/images/mine");

    const count = requests.length;

    gallery.deleteImage({
        id: 1,
        delete_url: "/api/images/1"
    });

    assert.equal(requests.length, count);
});

test("Failed deletion keeps the image", () => {
    const { components, requests } = setup();

    const gallery = components.gallery("/api/images/mine");

    const image = {
        id: 1,
        delete_url: "/api/images/1"
    };

    gallery.images = [image];

    gallery.deleteImage(image);

    requests.at(-1).respond(403, {
        message: "Unauthorised"
    });

    assert.equal(gallery.images.length, 1);
    assert.equal(gallery.success, false);
});