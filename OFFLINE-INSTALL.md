# Offline Bundle — SecureResearch AI

This bundle ships with `node_modules/` already installed, so **no network
connection is needed**. `npm install` is not required and will fail if you try
it — skip straight to the build.

## Run it (offline)

```bash
cd secureresearch-ai
npm run build
npm run start        # http://localhost:3000
```

That's it. Sign in with `demo@secureresearch.ai` / `research2024`.

## Why `npm install` fails

The bundle was prepared on **Linux x64**. If you are on a different platform,
or your machine has no internet, one of these applies:

| Symptom | Cause | Fix |
| --- | --- | --- |
| `ENOTFOUND` / `ETIMEDOUT` | No internet | Use this bundle as-is — skip `npm install` entirely |
| `EBADPLATFORM` on `@next/swc-*` | Not Linux x64 | See "Other platforms" below |
| `better_sqlite3.node` version mismatch | Different Node major version | See "Node version" below |
| `EACCES` on npm cache | Permission issue | `sudo chown -R $(whoami) ~/.npm` |

## Node version

The native SQLite module was compiled against **Node 22**. Running the same
major version avoids a rebuild:

```bash
node -v      # should be v22.x
```

If you have a different Node major version, `better-sqlite3` will throw
`NODE_MODULE_VERSION` mismatch. Two options:

1. Install Node 22 (recommended, no network needed if you have it locally).
2. Rebuild the native module — **requires internet**:
   ```bash
   npm rebuild better-sqlite3
   ```

## Other platforms

The bundled `@next/swc` and `@img` binaries are Linux x64 only. On macOS or
Windows you need internet to fetch the correct binaries:

```bash
rm -rf node_modules
npm install
npm run build
```

Alternatively, on a machine with internet, run:

```bash
npm install --cpu=x64 --os=darwin    # macOS example
```

and then copy the resulting `node_modules` over.

## Verify the bundle before building

```bash
node -e "require('better-sqlite3'); console.log('sqlite ok')"
```

If that prints `sqlite ok`, the native module works and the build will succeed.

## If you still want a normal npm install

On a machine with internet, from the project root:

```bash
rm -rf node_modules
npm ci                 # uses the pinned package-lock.json
```

If the default registry is blocked, try a mirror:

```bash
npm config set registry https://registry.npmmirror.com
npm ci
```

## What was removed from node_modules

To keep the bundle small, these were stripped and are **not needed at runtime**:

- Source maps (`*.map`) and documentation files
- The musl variant of the SWC binary (`@next/swc-linux-x64-musl`)
- Unused `lucide-react` icon distributions (ESM/UMD builds retained)
- `devDependencies` (TypeScript, Playwright, Tailwind CLI)

The build and runtime paths are unaffected. `npm run build` was verified to
succeed against this exact tree.
