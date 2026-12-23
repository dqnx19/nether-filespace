const { execFile } = require("child_process");
const { promisify } = require("util");

const execFileAsync = promisify(execFile);

export async function getPartitions() {
    const { stdout } = await execFileAsync("lsblk", [
        "--json",
        "--bytes",
        "--output",
        "PATH,SIZE,FSTYPE,LABEL,MOUNTPOINTS,RO,TYPE"
    ]);

    const json = JSON.parse(stdout).blockdevices.filter(
        device => device.type === "part"
    );

    return json.map(object => ({
        path: object.path,
        size: object.size,
        filesystem: object.fstype,
        name: object.label,
        mountpoints: object.mountpoints,
        readonly: object.ro
    }));
}