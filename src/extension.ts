// The module 'vscode' contains the VS Code extensibility API
// Import the module and reference it with the alias vscode in your code below
import * as vscode from "vscode";
import * as fs from "fs";
import * as path from "path";

type Mode = "item" | "block" | "entity";

// This method is called when your extension is activated
// Your extension is activated the very first time the command is executed
export function activate(context: vscode.ExtensionContext) {
    // Use the console to output diagnostic information (console.log) and errors (console.error)
    // This line of code will only be executed once when your extension is activated
    console.log(
        'Congratulations, your extension "minecraft-language-key-generator" is now active!'
    );

    // The command has been defined in the package.json file
    // Now provide the implementation of the command with registerCommand
    // The commandId parameter must match the command field in package.json
    const disposable = vscode.commands.registerCommand(
        "minecraft-language-key-generator.generateKeys",
        async () => {
            await main();
        }
    );

    context.subscriptions.push(disposable);
}

// This method is called when your extension is deactivated
export function deactivate() {}

async function main() {
    const workspaceFolder = vscode.workspace.workspaceFolders?.[0];
    if (!workspaceFolder) {
        vscode.window.showErrorMessage("No workspace folder open.");
        return;
    }

    const directoryPath = workspaceFolder.uri.fsPath;
    const projectName = path.basename(directoryPath);

    const langPath = path.join(directoryPath, `${projectName}-RP`, "texts", "en_US.lang");
    if (!fs.existsSync(langPath)) {
        vscode.window.showErrorMessage("en_US.lang file not found.");
        return;
    }

    const bpPath = path.join(directoryPath, `${projectName}-BP`);
    const [itemFiles, blockFiles, entityFiles] = getAllFiles(bpPath);

    const namespace = getNamespace(bpPath);
    if (!namespace) {
        vscode.window.showErrorMessage("Could not determine namespace.");
        return;
    }

    let contents = fs.readFileSync(langPath, "utf-8");
    if (!contents.endsWith("\n")) {
        contents += "\n";
    }

    contents = writeKeys(contents, itemFiles, namespace, "item");
    contents = writeKeys(contents, blockFiles, namespace, "block");
    contents = writeKeys(contents, entityFiles, namespace, "entity");

    fs.writeFileSync(langPath, contents, "utf-8");

    const langUri = vscode.Uri.file(langPath);
    const openDoc = vscode.workspace.textDocuments.find((doc) => doc.uri.fsPath === langPath);
    if (openDoc) {
        await vscode.commands.executeCommand("workbench.action.files.revert", langUri);
    }

    vscode.window.showInformationMessage("Language keys generated successfully.");
}

function writeKeys(contents: string, files: string[], namespace: string, mode: Mode): string {
    const lines = contents.split("\n");

    for (const file of files) {
        const [identifier, naturalName] = formatFileName(file);
        let key: string;
        switch (mode) {
            case "item":
                key = `item.${namespace}:${identifier}=`;
                break;
            case "block":
                key = `tile.${namespace}:${identifier}.name=`;
                break;
            case "entity":
                key = `entity.${namespace}:${identifier}.name=`;
                break;
            default:
                throw new Error("Invalid mode.");
        }
        const exists = lines.some((line) => line.startsWith(key));
        if (!exists) {
            const newLine = key + naturalName;
            contents += newLine + "\n";

            lines.push(newLine);
        }
    }
    return contents;
}

function getAllFiles(
    directory: string,
    options = { fullPath: false }
): [string[], string[], string[]] {
    const itemFiles = getFiles(path.join(directory, "items"), ".json", options);
    const blockFiles = getFiles(path.join(directory, "blocks"), ".json", options);
    const entityFiles = getFiles(path.join(directory, "entities"), ".json", options);
    return [itemFiles, blockFiles, entityFiles];
}

function getFiles(directory: string, extension: string, options = { fullPath: false }): string[] {
    const files: string[] = [];
    if (!fs.existsSync(directory)) return files;

    function walk(dir: string) {
        const items = fs.readdirSync(dir);
        for (const item of items) {
            const fullPath = path.join(dir, item);
            const stat = fs.statSync(fullPath);
            if (stat.isDirectory()) {
                walk(fullPath);
            } else if (item.toLowerCase().endsWith(extension)) {
                if (options.fullPath) {
                    files.push(fullPath);
                } else {
                    files.push(item);
                }
            }
        }
    }
    walk(directory);
    return files;
}

const fileTypes = ["minecraft:item", "minecraft:block", "minecraft:entity"];
function getNamespace(directory: string): string | undefined {
    const files = getAllFiles(directory, { fullPath: true }).flat();

    for (const file of files) {
        let json: any;
        try {
            json = JSON.parse(fs.readFileSync(file, "utf-8"));
        } catch (error) {
            console.warn(`Invalid JSON in ${file}`);
            continue;
        }
        for (const fileType of fileTypes) {
            const identifier = json[fileType]?.description?.identifier;
            if (!identifier) continue;

            return identifier.split(":")[0];
        }
    }
    return undefined;
}

function formatFileName(filename: string): [string, string] {
    let naturalName = filename;
    naturalName = path.parse(naturalName).name; // remove extension
    naturalName = path.parse(naturalName).name; // remove second extension

    const identifier = naturalName;
    naturalName = naturalName.replace(/_/g, " ");
    naturalName = naturalName.replace(/\b\w/g, (l) => l.toUpperCase()); // title case

    return [identifier, naturalName];
}
