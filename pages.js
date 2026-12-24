import * as App from "https://resolvedui.nether.click/components/js/App.js";
import * as Main from "https://resolvedui.nether.click/components/js/Main.js";
import * as Text from "https://resolvedui.nether.click/components/js/Text.js";
import * as Heading from "https://resolvedui.nether.click/components/js/Heading.js";
import * as Cards from "https://resolvedui.nether.click/components/js/Cards.js"

App.useStyles();
Main.useStyles();
Text.useStyles();
Heading.useStyles();
Cards.useStyles();

const linux = typeof process !== "undefined" && process.platform === "linux";

App.create({
    theme: "dark",
    font: "fredoka",
    language: "en",
    title: "Nether Filespace"
});

Main.create();

async function showHome() {
    if (linux) {
        const module = await import("./partitions.js");
        const partitions = await module.getPartitions();
        console.log(partitions)

        Cards.create({
            parent: "main",
            id: "partitions",
            cards: []
        })

        partitions.forEach(partition => {
            if (partition.name === "" || partition.mountpoints.length === 0) {
                return;
            }
            Cards.addCard({
                parent: "partitions",
                image: "",
                heading: partition.name
            })
        });

    } else {
        Heading.create({
            parent: "main",
            content: "Your platform is not supported",
            level: 1
        })
    }
}

showHome();