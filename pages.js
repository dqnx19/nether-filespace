import * as App from "https://resolvedui.nether.click/components/js/App.js";
import * as Main from "https://resolvedui.nether.click/components/js/Main.js";
import * as Text from "https://resolvedui.nether.click/components/js/Text.js";
import * as Heading from "https://resolvedui.nether.click/components/js/Heading.js";
import * as Cards from "https://resolvedui.nether.click/components/js/Cards.js";
import * as Table from "https://resolvedui.nether.click/components/js/Table.js"
import * as Button from "https://resolvedui.nether.click/components/js/Button.js"

App.useStyles();
Main.useStyles();
Text.useStyles();
Heading.useStyles();
Cards.useStyles();
Table.useStyles();
Button.useStyles();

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
                onclick: () => { showDirectory(partition.mountpoint) }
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

async function showDirectory(directory) {
    if (linux) {
        wipeMain();

        const { createRequire } = process.getBuiltinModule("node:module");
        const require = createRequire(import.meta.url);
        const fs = require("node:fs/promises");
        const path = require("node:path")

        let entries = await fs.readdir(directory, {
            withFileTypes: true
        });

        entries = entries.filter(entry =>
            !entry.isBlockDevice() &&
            !entry.isCharacterDevice() &&
            !entry.isFIFO() &&
            !entry.isSocket()
        );

        entries = entries.map(entry => {
            return {
                parent: entry.parentPath,
                name: entry.name,
                type: (entry.isDirectory() ? "Directory" : "File") + (entry.isSymbolicLink() ? " (Symbolic Link)" : ""),
            }
        })

        console.log(entries);

        Text.create({
            parent: "main",
            objects: [
                {
                    type: "paragraph",
                    text: "Current directory: " + directory
                }
            ]
        });

        Button.create({
            parent: "main",
            text: "Go to parent directory",
            onclick: () => {
                showDirectory(path.dirname(directory));
            }
        })

        const table = document.createElement("table");
        entries.forEach(entry => {
            const tableRow = document.createElement("tr");

            tableRow.innerHTML = `
                <td>${entry.name}</td>
                <td>${entry.type}</td>
            `;
            if (entry.type.includes("Directory")) {
                tableRow.onclick = () => { showDirectory(entry.parent + "/" + entry.name) }
            }
            if (entry.type.includes("File")) {
                tableRow.onclick = async () => {
                    const { shell } = require('electron');
                    await shell.openPath(entry.parent + "/" + entry.name);
                }
            }
            table.appendChild(tableRow);
        });

        document.querySelector("main").appendChild(table);
    } else {
        Heading.create({
            parent: "main",
            content: "Your platform is not supported",
            level: 1
        })
    }
}

showHome();