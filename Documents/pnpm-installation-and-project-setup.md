# PNPM – Installation, Project Setup and Dependency Management

## 1. What is PNPM?

PNPM is a package manager for JavaScript and Node.js projects.

It helps us:

- Install and manage dependencies.
- Manage project packages.
- Run project scripts.
- Manage development and production dependencies.
- Maintain consistent dependency versions using a lockfile.
- Execute CLI tools provided by installed packages.

PNPM is an alternative to npm and Yarn.

## 2. Installing PNPM Globally

PNPM can be installed globally on a system so that we can use it across different projects.

### Method 1: Install using npm

If Node.js and npm are already installed:

```bash
npm install -g pnpm
```

This installs PNPM globally.

### Method 2: Install using Corepack

Corepack is a package manager version-management tool distributed with some Node.js versions.

```bash
corepack enable
corepack prepare pnpm@latest --activate
```

**Note:** Corepack availability depends on the Node.js distribution and version. If unavailable, use the npm installation method.

## 3. Verifying Installation

After installing PNPM, verify that it is available globally.

### Check PNPM version

```bash
pnpm --version
```

This displays the installed PNPM version.

Example:

```text
10.x.x
```

### Check PNPM installation path

Windows:

```bash
where pnpm
```

Linux/macOS:

```bash
which pnpm
```

This displays the executable location.

### Verify Node.js

```bash
node --version
```

### Verify npm

```bash
npm --version
```

**Important:** PNPM requires Node.js to run.

## 4. Creating a New Project

We can create a new directory for our project and initialize it using PNPM.

### Step 1: Create a project directory

```bash
mkdir my-project
```

### Step 2: Navigate into the directory

```bash
cd my-project
```

### Step 3: Initialize the project

```bash
pnpm init
```

This creates a `package.json` file.

The `package.json` file contains project information, dependencies, scripts, and other configuration.

Example:

```json
{
  "name": "my-project",
  "version": "1.0.0",
  "description": "My Node.js project",
  "main": "index.js",
  "scripts": {
    "test": "echo \"Error: no test specified\" && exit 1"
  },
  "license": "MIT"
}
```

### Alternative: Initialize with default values

```bash
pnpm init
```

Follow the prompts to configure the project.

## 5. Understanding Project Files

After initializing a project and installing dependencies, we commonly see the following files and directories:

```text
my-project/
│
├── node_modules/
│
├── package.json
│
├── pnpm-lock.yaml
│
├── pnpm-workspace.yaml
│
└── index.js
```

### Important files

| File / Directory        | Purpose                                            |
| ----------------------- | -------------------------------------------------- |
| `package.json`        | Stores project metadata, dependencies and scripts  |
| `pnpm-lock.yaml`      | Records exact resolved dependency versions         |
| `node_modules/`       | Contains installed dependencies and links          |
| `pnpm-workspace.yaml` | Configures a PNPM workspace and workspace settings |
| `index.js`            | Example application entry point                    |

**Note:** `pnpm-workspace.yaml` is not necessarily created for every simple single-package project. It is commonly used when configuring workspaces and PNPM-specific settings.

## 6. Installing Production Dependencies

Production dependencies are packages required by the application when it runs.

### Install a package

```bash
pnpm add axios
```

This installs Axios as a production dependency.

### Install multiple packages

```bash
pnpm add axios express cors dotenv
```

### Install a specific version

```bash
pnpm add axios@1.7.9
```

### Install the latest version

```bash
pnpm add axios@latest
```

These dependencies are recorded under `dependencies` in `package.json`.

Example:

```json
{
  "dependencies": {
    "axios": "^1.7.9",
    "express": "^5.0.0"
  }
}
```

## 7. Installing Development Dependencies

Development dependencies are packages primarily required during development, testing, and building.

They are not generally required as runtime dependencies of the deployed application.

### Install a development dependency

```bash
pnpm add -D jest
```

### Install multiple development dependencies

```bash
pnpm add -D nodemon eslint prettier
```

### Install a specific version

```bash
pnpm add -D jest@30.0.0
```

These dependencies are recorded under `devDependencies` in `package.json`.

Example:

```json
{
  "devDependencies": {
    "jest": "^30.0.0",
    "nodemon": "^3.0.0",
    "eslint": "^9.0.0"
  }
}
```

## 8. Installing Dependencies from package.json

When we download or clone an existing project, its dependencies might not be installed.

We can install them using:

```bash
pnpm install
```

Or simply:

```bash
pnpm i
```

PNPM reads the `package.json` and lockfile and installs the required dependencies.

### Install only production dependencies

```bash
pnpm install --prod
```

This installs production dependencies without development dependencies.

### Install dependencies using the existing lockfile strictly

```bash
pnpm install --frozen-lockfile
```

This prevents PNPM from modifying the lockfile. The command fails if the lockfile is not consistent with the project manifests.

## 9. Understanding pnpm exec

The `pnpm exec` command executes CLI tools available from the project's dependencies.

### Example 1: Jest

Install Jest:

```bash
pnpm add -D jest
```

Check its version:

```bash
pnpm exec jest --version
```

Run Jest:

```bash
pnpm exec jest
```

### Example 2: Nodemon

Install Nodemon:

```bash
pnpm add -D nodemon
```

Run a Node.js application:

```bash
pnpm exec nodemon index.js
```

### Example 3: ESLint

Install ESLint:

```bash
pnpm add -D eslint
```

Execute:

```bash
pnpm exec eslint .
```

**Important:** `pnpm exec` is used for executable CLI tools, not ordinary JavaScript libraries.

For example, Axios is imported into JavaScript instead of being executed directly through `pnpm exec`.

## 10. Understanding pnpm dlx

The `pnpm dlx` command downloads and executes a package without adding it as a permanent project dependency.

It is useful for running temporary CLI tools.

### Example 1: Run a temporary CLI

```bash
pnpm dlx cowsay "Hello PNPM"
```

### Example 2: Create a Vite project

```bash
pnpm dlx create-vite my-app
```

Navigate into the project:

```bash
cd my-app
```

Install dependencies:

```bash
pnpm install
```

Start the development server:

```bash
pnpm run dev
```

**Difference between exec and dlx:**

| Command       | Purpose                                    |
| ------------- | ------------------------------------------ |
| `pnpm exec` | Executes an already available project CLI  |
| `pnpm dlx`  | Downloads and executes a temporary package |

## 11. Understanding pnpm run

The `pnpm run` command executes scripts defined in `package.json`.

Example:

```json
{
  "scripts": {
    "start": "node index.js",
    "dev": "nodemon index.js",
    "test": "jest",
    "lint": "eslint ."
  }
}
```

### Execute scripts

Start the application:

```bash
pnpm run start
```

Start the development server:

```bash
pnpm run dev
```

Run tests:

```bash
pnpm run test
```

Run ESLint:

```bash
pnpm run lint
```

### Short commands

Some scripts can also be executed without explicitly writing `run`.

```bash
pnpm start
pnpm test
```

For consistency, `pnpm run script-name` is useful when working with custom scripts.

## 12. Managing Dependencies

### List installed dependencies

```bash
pnpm list
```

### Display only production dependencies

```bash
pnpm list --prod
```

### Display only development dependencies

```bash
pnpm list --dev
```

### Display dependency tree

```bash
pnpm list --depth Infinity
```

### Check outdated packages

```bash
pnpm outdated
```

### Update dependencies

Update dependencies within their permitted version ranges:

```bash
pnpm update
```

Update a specific package:

```bash
pnpm update axios
```

Update all dependencies to their latest versions, including versions outside the currently specified ranges:

```bash
pnpm update --latest
```

**Note:** Updating dependencies can introduce breaking changes. Review the package changes and run tests afterward.

## 13. Removing Dependencies

### Remove a production dependency

```bash
pnpm remove axios
```

### Remove a development dependency

```bash
pnpm remove -D jest
```

### Remove multiple dependencies

```bash
pnpm remove axios express
```

PNPM removes the package from the project configuration and updates the lockfile.

## 14. Understanding pnpm store

PNPM uses a content-addressable store to save downloaded package files.

Instead of independently duplicating package contents for every project, PNPM uses links to reuse files from its store.

### Check store location

```bash
pnpm store path
```

### Check store status

```bash
pnpm store status
```

### Prune unused packages

```bash
pnpm store prune
```

This removes unreferenced packages from the store.

**Note:** Do not confuse the PNPM store with the project's `node_modules` directory. They serve different purposes.

## 15. Useful PNPM Configuration Commands

### Display configuration

```bash
pnpm config list
```

### Get a configuration value

```bash
pnpm config get registry
```

### Set the package registry

```bash
pnpm config set registry https://registry.npmjs.org/
```

### Remove a configuration value

```bash
pnpm config delete registry
```

## 16. Important PNPM Commands – Quick Revision

| Command                            | Purpose                                     |
| ---------------------------------- | ------------------------------------------- |
| `pnpm --version`                 | Check PNPM version                          |
| `pnpm init`                      | Initialize a project                        |
| `pnpm add package`               | Install production dependency               |
| `pnpm add -D package`            | Install development dependency              |
| `pnpm install`                   | Install project dependencies                |
| `pnpm install --prod`            | Install production dependencies only        |
| `pnpm install --frozen-lockfile` | Install without modifying the lockfile      |
| `pnpm remove package`            | Remove a dependency                         |
| `pnpm update`                    | Update dependencies                         |
| `pnpm outdated`                  | Check outdated dependencies                 |
| `pnpm list`                      | Display installed dependencies              |
| `pnpm exec command`              | Execute an installed CLI tool               |
| `pnpm dlx package`               | Download and execute a temporary package    |
| `pnpm run script`                | Execute a package.json script               |
| `pnpm rebuild`                   | Rebuild applicable dependencies             |
| `pnpm approve-builds`            | Manage dependency build-script approvals    |
| `pnpm store path`                | Display PNPM store location                 |
| `pnpm store status`              | Check store package modifications           |
| `pnpm store prune`               | Remove unreferenced packages from the store |
| `pnpm config list`               | Display PNPM configuration                  |
| `pnpm config get registry`       | Display configured package registry         |

## 17. Complete Project Setup Workflow

Here is a practical workflow for creating a new Node.js project using PNPM.

### Step 1: Install PNPM globally

```bash
npm install -g pnpm
```

### Step 2: Verify installation

```bash
pnpm --version
```

### Step 3: Create a project

```bash
mkdir discussion-forum
cd discussion-forum
```

### Step 4: Initialize the project

```bash
pnpm init
```

### Step 5: Install production dependencies

```bash
pnpm add express axios cors dotenv
```

### Step 6: Install development dependencies

```bash
pnpm add -D nodemon jest eslint prettier
```

### Step 7: Create the application entry point

Create an `index.js` file.

```javascript
const express = require('express');

const app = express();

app.use(express.json());

app.get('/', (req, res) => {
    res.json({
        message: 'Discussion Forum API is running'
    });
});

const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});
```

### Step 8: Configure scripts in package.json

```json
{
  "scripts": {
    "start": "node index.js",
    "dev": "nodemon index.js",
    "test": "jest"
  }
}
```

### Step 9: Start the development server

```bash
pnpm run dev
```

### Step 10: Verify installed dependencies

```bash
pnpm list
```

### Step 11: Verify the application

Open:

```text
http://localhost:3000
```

Expected response:

```json
{
  "message": "Discussion Forum API is running"
}
```

---

## 18. Key Takeaways

1. PNPM can be installed globally using npm or Corepack.
2. `pnpm --version` verifies the installation.
3. `pnpm init` initializes a new Node.js project.
4. `package.json` stores project metadata, dependencies, and scripts.
5. `pnpm-lock.yaml` records resolved dependency versions.
6. `pnpm add` installs production dependencies.
7. `pnpm add -D` installs development dependencies.
8. `pnpm install` installs dependencies from the project configuration.
9. `pnpm exec` executes installed CLI tools.
10. `pnpm dlx` downloads and executes temporary CLI tools.
11. `pnpm run` executes scripts defined in `package.json`.
12. `pnpm update` updates project dependencies.
13. `pnpm remove` removes dependencies.
14. PNPM uses a shared content-addressable store to reduce unnecessary package duplication.

## Final Conclusion

PNPM provides a complete dependency-management workflow for JavaScript and Node.js development.

The essential workflow to remember:

```bash
# Install PNPM
npm install -g pnpm

# Verify installation
pnpm --version

# Create project
mkdir my-project
cd my-project

# Initialize project
pnpm init

# Install production dependencies
pnpm add express axios dotenv

# Install development dependencies
pnpm add -D nodemon jest

# Check dependencies
pnpm list

# Run application
pnpm run dev

# Update dependencies
pnpm update

# Remove dependency
pnpm remove axios
```

**Remember:** Use PNPM to manage project dependencies consistently, keep production and development packages separate, and execute project tools through the appropriate commands.