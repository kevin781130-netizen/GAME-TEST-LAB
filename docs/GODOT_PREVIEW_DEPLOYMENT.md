# GAME-TEST-LAB — private Godot preview sync

Workflow: `.github/workflows/godot-preview-sync.yml`

Source repository: `kevin781130-netizen/shanhe-iron-blood` (private).
Source branch: `feat/godot-web-preview-bridge-20261208`.
Required target-repository secret: `SHANHE_SOURCE_READ_TOKEN` (fine-grained token with Contents: Read-only on the source repository only).

## Behavior

- Runs on workflow-file changes to main, manually, and every 15 minutes.
- Checks out the private Godot source with the read-only secret; the token is not persisted in the source checkout.
- Skips the expensive engine setup/build when the source SHA already matches the deployed build metadata.
- Installs Godot 4.3 and its Web export templates, imports the project, runs the main-scene test and all ten existing Godot smoke suites, and exports the Web preset.
- Only after every smoke test and the export file checks pass, copies the generated build to `shanhe-godot/` in this public repository, adds a landing-page card, and commits the generated files to main.
- The existing Three.js preview directories are not modified or deleted. The existing Pages branch deployment publishes the new directory as part of the same site.

## Acceptance boundaries

A successful workflow must be followed by a successful `pages build and deployment` run and a browser check of `/shanhe-godot/`. A passing engine smoke suite does not prove visual, audio, controller, touch, or device acceptance.

Generated output only is copied to the public repository. Private source code and the source token are not copied.