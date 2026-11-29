const fs = require("node:fs");
const vm = require("node:vm");
const path = require("node:path");

function setup() {
    const events = {};
    const components = {};
    const stores = {};
    const requests = [];
    const elements = {};

    class MockXHR {
        constructor() {
            this.headers = {};
            requests.push(this);
        }

        open(method, url, async) {
            this.method = method;
            this.url = url;
            this.async = async;
        }

        setRequestHeader(name, value) {
            this.headers[name] = value;
        }

        send(data) {
            this.data = data;
        }

        respond(status, response) {
            this.status = status;
            this.responseText = JSON.stringify(response);
            this.onload();
        }
    }

    const context = {
        document: {
            addEventListener(name, callback) {
                events[name] = callback;
            },

            querySelector(selector) {
                if (selector.includes("csrf-token")) {
                    return { content: "test-csrf" };
                }

                if (selector.includes("api-token")) {
                    return { content: "test-api" };
                }

                return null;
            },

            getElementById(id) {
                return elements[id] || null;
            }
        },

        Alpine: {
            store(name, value) {
                if (value !== undefined) {
                    stores[name] = value;
                }

                return stores[name];
            },

            data(name, callback) {
                components[name] = callback;
            }
        },

        XMLHttpRequest: MockXHR,

        FormData: class {
            constructor(form) {
                this.form = form;
            }
        },

        URL: {
            createObjectURL() {
                return "blob:test-image";
            },

            revokeObjectURL() {}
        },

        confirm: () => true
    };

    vm.createContext(context);

    const code = fs.readFileSync(
        path.join(__dirname, "../../public/js/app.js"),
        "utf8"
    );

    vm.runInContext(code, context);

    events["alpine:init"]();

    return {
        context,
        events,
        components,
        stores,
        requests,
        elements
    };
}

module.exports = { setup };