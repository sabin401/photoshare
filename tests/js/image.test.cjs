const test = require("node:test");
const assert = require("node:assert/strict");
const { setup } = require("./setup.cjs");

function createForm(files) {
    return {
        action: "/api/images",
        querySelector() {
            return { files };
        },
        reset() {
            this.resetCalled = true;
        }
    };
}

test("Default image filter is none", () => {
    const { components } = setup();

    const publisher = components.publishImage();

    assert.equal(publisher.filter, "none");
});

test("Image preview is generated", () => {
    const { components } = setup();

    const publisher = components.publishImage();

    publisher.previewImage({
        target: {
            files: [{ name: "photo.jpg" }]
        }
    });

    assert.equal(publisher.preview, "blob:test-image");
});

test("Publishing without an image is rejected", () => {
    const { components, requests } = setup();

    const publisher = components.publishImage();
    const count = requests.length;

    publisher.publish({
        target: createForm([])
    });

    assert.equal(
        publisher.message,
        "Please select an image."
    );

    assert.equal(publisher.success, false);
    assert.equal(requests.length, count);
});

test("Images larger than 5 MB are rejected", () => {
    const { components } = setup();

    const publisher = components.publishImage();

    publisher.publish({
        target: createForm([
            { size: 6 * 1024 * 1024 }
        ])
    });

    assert.equal(publisher.success, false);

    assert.equal(
        publisher.message,
        "Image must be smaller than 5 MB."
    );
});

test("Successful image publishing resets the form", () => {
    const { components, requests } = setup();

    const publisher = components.publishImage();

    const form = createForm([{ size: 1024 }]);

    publisher.title = "Test Image";
    publisher.filter = "sepia";

    publisher.publish({ target: form });

    assert.equal(publisher.submitting, true);

    requests.at(-1).respond(201, {
        message: "Image published successfully."
    });

    assert.equal(publisher.success, true);
    assert.equal(publisher.submitting, false);
    assert.equal(publisher.title, "");
    assert.equal(publisher.filter, "none");
    assert.equal(form.resetCalled, true);
});

test("Failed publishing displays an error", () => {
    const { components, requests } = setup();

    const publisher = components.publishImage();

    publisher.publish({
        target: createForm([{ size: 1024 }])
    });

    requests.at(-1).respond(422, {
        message: "Duplicate image title."
    });

    assert.equal(publisher.success, false);
    assert.equal(publisher.submitting, false);
    assert.equal(
        publisher.message,
        "Duplicate image title."
    );
});

// Mock elements for the image editing view

function editSetup() {
    const environment = setup();

    function element(properties = {}) {
        return {
            events: {},
            addEventListener(name, callback) {
                this.events[name] = callback;
            },
            ...properties
        };
    }

    const button = { disabled: false };

    const form = element({
        action: "/api/images/1",
        querySelector: () => button
    });

    const input = element({
        files: [],
        value: "photo.jpg"
    });

    const preview = element({
        src: "original.jpg",
        getAttribute: () => "original.jpg"
    });

    const filter = element({ value: "sepia" });

    const message = {};

    Object.assign(environment.elements, {
        "edit-image-form": form,
        "image": input,
        "image-preview": preview,
        "filter": filter,
        "response-message": message
    });

    environment.events.DOMContentLoaded();

    return {
        ...environment,
        form,
        input,
        preview,
        filter,
        message,
        button
    };
}

test("Editing applies the selected filter", () => {
    const { filter, preview } = editSetup();

    filter.events.change();

    assert.equal(
        preview.className,
        "image-preview filter-sepia"
    );
});

test("Editing previews a replacement image", () => {
    const { input, preview } = editSetup();

    input.files = [{ name: "new.jpg" }];

    input.events.change();

    assert.equal(preview.src, "blob:test-image");
});

test("Successful image update changes the preview", () => {
    const environment = editSetup();

    let prevented = false;

    environment.form.events.submit({
        preventDefault() {
            prevented = true;
        }
    });

    assert.equal(prevented, true);
    assert.equal(environment.button.disabled, true);

    environment.requests.at(-1).respond(200, {
        message: "Image updated successfully.",
        image_url: "updated.jpg",
        filter: "sepia"
    });

    assert.equal(environment.button.disabled, false);
    assert.equal(environment.message.className, "success");
    assert.equal(environment.preview.src, "updated.jpg");

    assert.equal(
        environment.preview.className,
        "image-preview filter-sepia"
    );

    assert.equal(environment.input.value, "");
});

test("Failed image update displays an error", () => {
    const environment = editSetup();

    environment.form.events.submit({
        preventDefault() {}
    });

    environment.requests.at(-1).respond(422, {
        message: "Update failed."
    });

    assert.equal(environment.button.disabled, false);
    assert.equal(environment.message.className, "error");
    assert.equal(environment.preview.src, "original.jpg");
});