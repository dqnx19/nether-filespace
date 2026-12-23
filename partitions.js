import { execFile } from "node:child_process";
import { promisify } from "node:util";

const execFileAsync = promisify(execFile);

export async function getPartitions() {
    const partitions = []

    const output = await execFileAsync("lsblk", [
        "--json",
        "--bytes",
        "--output",
        "PATH,SIZE,FSTYPE,LABEL,MOUNTPOINTS,RO,TYPE"
    ])

    const json = JSON.parse(output.stdout).blockdevices.filter(
        device => device.type === "part"
    );


    json.forEach(object => {
        partitions.push({
            path: object.path,
            size: object.size,
            filesystem: object.fstype,
            name: object.label,
            mountpoints: object.mountpoints,
            readonly: object.ro
        })
    });

    return partitions;
}