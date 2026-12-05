# PNPM – Dependency Installation and Build Script Security

## 1. What is PNPM?

PNPM is a package manager for JavaScript and Node.js projects. It helps us install, manage, update, and remove project dependencies.

**Examples:**

```bash
pnpm add axios
pnpm add -D jest
```

- `pnpm add package-name` – Installs a production dependency.
- `pnpm add -D package-name` – Installs a development dependency.

## 2. Installing Dependencies

We installed Jest as a development dependency:

```bash
pnpm add -D jest
```

We also installed Axios as a production dependency:

```bash
pnpm add axios
```

Both packages were downloaded and added successfully.

However, PNPM displayed the following error:

```text
ERR_PNPM_IGNORED_BUILDS

Ignored build scripts: @parcel/watcher@2.6.0

Run "pnpm approve-builds" to pick which dependencies should be allowed to run scripts.
```

### Why did this happen?

Recent PNPM versions restrict dependency lifecycle scripts for security reasons.

Some packages execute scripts during installation to:

- Compile native binaries.
- Download platform-specific binaries.
- Build native Node.js modules.
- Perform other installation-related operations.

Allowing every dependency to execute scripts automatically could introduce security risks.

Therefore, PNPM lets us decide which dependencies are trusted to execute their build scripts.

## 3. Understanding pnpm approve-builds

**Command:**

```bash
pnpm approve-builds
```

This command displays dependencies whose build scripts require approval.

### How to use it

1. Run `pnpm approve-builds`.
2. Navigate through the package list using the arrow keys.
3. Press `Space` to select a package.
4. Press `Enter` to confirm.

**Important:** Pressing Enter without selecting anything means no packages are approved.

In our first attempt, we received:

```text
All packages were added to allowBuilds with value false.
```

This meant that the packages were recorded as not approved.

## 4. Understanding allowBuilds in pnpm-workspace.yaml

PNPM stores build-script approval settings in the project configuration.

**Example:**

```yaml
allowBuilds:
  '@parcel/watcher': false
```

Here:

- `true` means the package is allowed to execute build scripts.
- `false` means the package is not allowed to execute build scripts.

We manually changed the configuration.

**Before:**

```yaml
allowBuilds:
  '@parcel/watcher': false
```

**After:**

```yaml
allowBuilds:
  '@parcel/watcher': true
```

Now PNPM is allowed to execute the build scripts of `@parcel/watcher`.

**Note:** Approval permits execution of build scripts; it does not guarantee that the package's build will succeed.

## 5. Understanding pnpm rebuild

**Command:**

```bash
pnpm rebuild @parcel/watcher
```

This command executes the approved build or lifecycle scripts for the specified dependency.

Our output:

```text
node_modules/.pnpm/@parcel+watcher@2.6.0/node_modules/@parcel/watcher: Running install script, done in 166ms

Done in 482ms using pnpm v12.23.0
```

This confirms that the install script executed successfully.

We can also rebuild all applicable dependencies using:

```bash
pnpm rebuild
```

## 6. Understanding pnpm install

**Command:**

```bash
pnpm install
```

This command installs project dependencies based on the `package.json` and lockfile.

It also checks whether the installed dependencies are consistent with the project configuration.

Our output:

```text
Lockfile is up to date, resolution step is skipped
Done in 72ms
```

This indicates that the lockfile was already up to date and no additional installation was required.

## 7. Understanding pnpm list

**Command:**

```bash
pnpm list
```

This displays the dependencies installed in the current project.

Our project output:

```text
discussion_formus_app@0.0.1

dependencies:
├── axios@1.22.0
├── express@5.3.0

devDependencies:
├── jest@30.5.2
└── nodemon@3.1.14

4 packages
```

### Types of dependencies

**Production dependencies**

These are required when the application runs in production.

Examples:

- Axios – HTTP client for making API requests.
- Express – Node.js web application framework.

**Development dependencies**

These are primarily required during development and testing.

Examples:

- Jest – JavaScript testing framework.
- Nodemon – Automatically restarts the Node.js application when files change.

## 8. Understanding pnpm exec

The `pnpm exec` command executes CLI commands available from the project's dependencies.

### Example 1: Jest

**Command:**

```bash
pnpm exec jest --version
```

**Output:**

```text
30.5.2
```

This works because Jest provides a command-line interface.

### Example 2: Axios

**Command:**

```bash
pnpm exec axios --version
```

**Output:**

```text
ERR_PNPM_RECURSIVE_EXEC_FIRST_FAIL

Command "axios" not found.
```

**Why?**

Axios is a JavaScript HTTP client library, not a CLI application.

We cannot execute Axios directly using `pnpm exec`.

Instead, we import Axios into our JavaScript application.

**Example:**

```javascript
const axios = require('axios');

async function getUsers() {
    try {
        const response = await axios.get(
            'https://jsonplaceholder.typicode.com/users'
        );

        console.log(response.data);
    } catch (error) {
        console.error(error.message);
    }
}

getUsers();
```

## 9. Complete Workflow We Followed

Here is the complete workflow we performed.

### Step 1: Install Jest

```bash
pnpm add -D jest
```

### Step 2: Install Axios

```bash
pnpm add axios
```

### Step 3: Check installed dependencies

```bash
pnpm list
```

### Step 4: Check pending build-script approvals

```bash
pnpm approve-builds
```

### Step 5: Update pnpm-workspace.yaml

We changed:

**Before:**

```yaml
allowBuilds:
  '@parcel/watcher': false
```

**After:**

```yaml
allowBuilds:
  '@parcel/watcher': true
```

### Step 6: Rebuild the approved dependency

```bash
pnpm rebuild @parcel/watcher
```

### Step 7: Verify installation

```bash
pnpm install
```

### Step 8: Check dependencies again

```bash
pnpm list
```

### Step 9: Verify Jest

```bash
pnpm exec jest --version
```

Everything worked successfully.

---

## 10. Important Commands – Quick Revision

| Command                       | Purpose                         |
| ----------------------------- | ------------------------------- |
| `pnpm add axios`            | Install production dependency   |
| `pnpm add -D jest`          | Install development dependency  |
| `pnpm list`                 | Display installed dependencies  |
| `pnpm approve-builds`       | Manage build-script approvals   |
| `pnpm rebuild`              | Rebuild applicable dependencies |
| `pnpm rebuild package-name` | Rebuild a specific dependency   |
| `pnpm install`              | Install project dependencies    |
| `pnpm exec jest --version`  | Execute Jest CLI                |
| `pnpm remove axios`         | Remove a dependency             |
| `pnpm remove -D jest`       | Remove a development dependency |

## 11. Key Takeaways

1. PNPM restricts dependency lifecycle scripts for security reasons.
2. Installing a package and approving its build scripts are two different things.
3. `pnpm approve-builds` allows us to choose which dependencies can execute build scripts.
4. `allowBuilds` stores the approval configuration in `pnpm-workspace.yaml`.
5. `true` allows a dependency's build scripts; `false` blocks them.
6. `pnpm rebuild` executes the approved build scripts.
7. `pnpm install` ensures project dependencies are installed according to the project configuration and lockfile.
8. `pnpm exec` executes CLI applications, not ordinary JavaScript libraries.
9. Jest provides a CLI, whereas Axios is used through JavaScript imports.
10. We should approve only trusted dependencies instead of disabling build-script security globally.

## Final Conclusion

We successfully installed Jest and Axios, understood why PNPM blocked the `@parcel/watcher` install script, configured its build-script permission, rebuilt the dependency, and verified that our project dependencies were installed correctly.

The main security workflow to remember is:

```bash
pnpm approve-builds
pnpm rebuild
pnpm install
pnpm list
```

**Remember:** PNPM's build-script approval mechanism provides more control over which third-party dependencies are allowed to execute installation scripts in our project.
