# Minecraft Language Generator

Generates language keys for Minecraft addons automatically.

## Features

- Scans your Minecraft addon project for item, block, and entity JSON files.
- Generates corresponding language keys in `en_US.lang`.
- Adds a button in the editor title bar when editing `.lang` files for easy access.
- Prevents duplicate keys from being added.

## Requirements

- A Minecraft addon project with the structure:
    ```
    YourProject/
    ├── YourProject-BP/
    │   ├── items/     (contains .json files)
    │   ├── blocks/    (contains .json files)
    │   └── entities/  (contains .json files)
    └── YourProject-RP/
        └── texts/
            └── en_US.lang  (must exist)
    ```
- Open the project folder in VS Code.

## How to Use

1. Open a `.lang` file in your addon project.
2. Click the "QCS: Generate Lang File" button in the editor title bar (or use the Command Palette: `Ctrl+Shift+P` > "QCS: Generate Lang File").
3. The extension will scan for files and append new keys to `en_US.lang`.

## Extension Settings

This extension does not add any configurable settings.

## Known Issues

- Only works with the specified project structure.
- Requires the `en_US.lang` file to already exist.

## Release Notes

### 0.0.1

Initial release with basic key generation functionality.

## Disclaimer

This VScode extension was **Vibe Coded**.
