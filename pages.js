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

const wipeMain = () => {
    document.querySelector("main").innerHTML = ""
}

async function showHome() {
    wipeMain()

    if (linux) {
        Cards.create({
            parent: "main",
            id: "partitions",
            cards: []
        })
        const { createRequire } = process.getBuiltinModule("node:module");
        const require = createRequire(import.meta.url);
        
        const psutil = require("@jkuri/psutil");
        let partitions = await psutil.getDiskPartitionsAsync();
        partitions = partitions.filter(partition => {
            if (!partition.mountpoint) return false;
            if (["/boot", "/boot/efi"].includes(partition.mountpoint)) return false;
            if (["tmpfs", "sysfs", "proc"].includes(partition.fstype)) return false;
            return true;
        });
        console.log(partitions);

        partitions.forEach(partition => {
            Cards.addCard({
                parent: "partitions",
                image: "",
                heading: partition.mountpoint,
                onclick: () => { }
            })
        })

    } else {
        Heading.create({
            parent: "main",
            content: "Your platform is not supported",
            level: 1
        })
    }
}

showHome();