# Gimbal Lab

A graphite and warm-orange instrument workspace for FPV radios and browser-compatible gamepads. Static React, TypeScript, Vite and Tailwind; no backend, analytics, WebUSB or WebHID permissions.

**[Open Gimbal Lab](https://soorya-john.github.io/gimbal-lab/)** · [Public source](https://github.com/Soorya-John/gimbal-lab)

![Desktop workspace](docs/desktop.png)

## Run locally

Node 24 recommended. `npm ci`, then `npm run dev`. The local URL includes `/gimbal-lab/`.

`npm run typecheck`, `npm run lint`, `npm test`, `npm run build`. Production output is `dist/`. For browser QA, start the server and run `node docs/verify.mjs` (Microsoft Edge installed locally), or set `TEST_URL` for the deployed site. In CI install Playwright Chromium first and set `CI=true`.

## Illustrated variants

| RadioMaster model | Front illustration target |
| --- | --- |
| Pocket | M2, Charcoal shell, standard X5 Hall gimbals |
| Boxer | M2, black shell, standard V4 Hall gimbals |
| TX16S | Mark II, black shell, V4 Hall gimbals |

Original SVG artwork references official photographs and annotated diagrams. It is a stylized front view, not a mechanical drawing. RF module variants are not detected. AG01, MAX, Crush and other shell variants are not represented. Rear controls, navigation buttons and trims are static details, not all individually mappable. TX16S rear switches are projected at the shoulders. Pocket translucent shell is represented by an opaque material treatment. See [research and limitations](docs/REFERENCES.md).

## Connect and map

Connect with a data-capable USB cable; select **USB joystick** on the radio. Focus the page and press a controller button if discovery needs interaction. Select the discovered device and select the radio manually. Browser device IDs do not reliably identify exact radio models.

Radio USB joystick mode can expose mixer output channels rather than physical controls. A trim, switch or knob may never be exposed. No verified radio USB mapping presets are bundled. Real radios start unmapped. Select a physical control or open Mapping & calibration, listen while moving only that control, select a candidate or choose an axis/button index manually, verify its preview and confirm. Detection filters changes below 0.22; all simultaneous candidates remain available. Mixed channels cannot recover separate physical controls. Shared sources are warned about.

Set inversion, center, endpoints and deadzone in the mapping dialog. Minimum must be below center and maximum above it. Switch interpretation supports two or three positions; three-position thresholds are ±0.33 after calibration. This changes only this app’s interpretation, never firmware or OS settings. Mode 1–4 presets change logical labels only, preserving physical positions and raw axes. Raw readings remain in diagnostics. Label a control “not exposed” only after checking radio configuration (that label is session-only).

Profiles persist per model and browser device ID. Export JSON for backup; import validates version, sources, indices and calibration before replacing a profile. Reset affects only the active profile. Storage failures produce a visible error. Device IDs are not guaranteed unique, so identical controllers can share a profile. Demo uses deterministic frame generation and the same processing/illustration pipeline; its bindings stay fixed for repeatability and are explicitly labeled simulated. Exit demo before testing hardware.

To move a mapping to another browser, select the device and radio model, then choose **Mapping & calibration** > **Export JSON**. In the destination browser, select the intended device and model before choosing **Import JSON**. Import replaces the active profile, so export any mapping you want to keep first.

To start over, select the device and model, then choose **Reset this profile** under **Mapping & calibration**. Export a copy first if you want to reuse the current mappings later.

Standard gamepads use browser standard-layout indices. Unknown layouts retain raw axis and button indices, with a generic two-stick view; positional face-button claims are omitted. Triggers retain analog browser values in button meters. Multiple devices can be selected. Disconnect clears readings; background tabs pause observations.

### Choose stick labels

Select **Mode 1 labels** through **Mode 4 labels** under the illustration to change the GIMBALS meter labels. Existing bindings stay attached to the same physical controls.

| Mode | Left horizontal (LX) | Left vertical (LY) | Right horizontal (RX) | Right vertical (RY) |
| --- | --- | --- | --- | --- |
| 1 | Yaw | Pitch | Roll | Throttle |
| 2 | Yaw | Throttle | Roll | Pitch |
| 3 | Roll | Pitch | Yaw | Throttle |
| 4 | Roll | Throttle | Yaw | Pitch |

### View stick movement

Enable **Stick trails** under the radio illustration to see recent movement. Toggle **Travel guides** to show the center and travel overlays while checking your mapped sticks.

### Read the raw input diagnostics

Open **Input diagnostics** to see the browser's raw axis and button indices. The range trace plots axes 0 and 1. If your stick uses other axes, check their numbered readings below the trace.

### Troubleshoot USB input

1. If your radio is missing from the device picker, check that it is in **USB joystick** mode, then focus the page and press a radio button.
2. Once the radio appears, open **Input diagnostics** and move one stick or switch at a time. Watch which raw axis or button changes. If the radio appears but a specific control produces no change, check whether the radio's mixer sends that control to a USB joystick channel.
3. If a raw value changes but the illustration stays still, bind the physical control to that axis or button under **Mapping & calibration**. Check the preview before confirming.

To inspect center jitter, release the stick and let the recent sample window settle. Read the **span** for its raw axis. Recent stick movement also increases that span.

### Fine-tune a mapping

If automatic detection is ambiguous, open the control's mapping dialog and match **Source** and **Index** to the entry in **Input diagnostics**. For example, AX2 is **Axis** with index 2, and B4 is **Button** with index 4.

If the candidate list is noisy, return the control to its starting position and click **Listen for movement** again to take a fresh baseline. Move only the intended control while watching for candidates.

For a stick axis, read **Raw** at each end of travel and with the stick released. Use the lowest reading for **min**, the highest for **max**, and the released reading for **center**. Check that the preview is near zero at rest and reaches both ends of its range.

If the illustrated control moves in the opposite direction, toggle **Invert** and check the preview again. If the preview moves slightly with the stick released, increase **deadzone** in small steps and check that intentional motion still registers.

For a positional switch, set **Interpretation** to **2 positions** or **3 positions** to match the input. Move through each detent and verify that it produces a distinct preview value before confirming.

Use **Confirm mapping** to save the draft once the preview matches the control. To discard draft calibration or source edits, use the close button in the mapping dialog.

## Architecture / new radios

`src/input.ts` handles browser sampling and device selection; `engine.ts` handles processing, demo, detection and JSON validation; `catalog.ts` stores variants, physical anchors, source links and limitations; `Radio.tsx` draws independent animated SVG parts; `main.tsx` composes the workspace, meters, mapping, profiles and diagnostics. A subscription store samples through requestAnimationFrame at a capped observation frequency. The current workspace subscribes as a unit; further component-level subscriptions would improve very large catalogs.

To add a model, verify official front and angled photographs plus an annotated control diagram. Add its typed catalog entry with a distinct outline, gimbals, screen and control anchors. Extend the SVG for its unique details, record unresolved details and sources, inspect desktop/mobile screenshots, and add processing tests when introducing a new control type. Do not add an assumed USB mapping. Mapping provenance is explicitly either user-created or deterministic demo; there are no verified hardware presets.

## Static deployment

GitHub Actions verifies type checking, lint, unit tests and build, uploads `dist/`, then deploys with official Pages actions. Pages source must be GitHub Actions. The `github-pages` environment and `pages: write` / `id-token: write` permissions are configured. Vite base is `/gimbal-lab/`; change it if renaming the repository. The app uses one page, so refresh works without route rewrites. All runtime assets are local, with system fonts and no hotlinked photos.

## Verification and limitations

Seven automated unit tests cover calibration/endpoints, inversion, deadzones, switch quantization, ambiguous detection, profile validation, disconnected data and deterministic demo. `docs/verify.mjs` exercises demo, all models, meters, mapping confirmation, settings, mocked unknown/standard device discovery, disconnect/reconnect, refresh, mobile overflow and browser page errors. Screenshots in `docs/` are generated from the actual app. Mocked devices do **not** verify real USB compatibility. **Physical hardware testing remains outstanding.**

For a USB hardware check, exit demo, select the connected device and verify that moving a physical control changes an entry in **Input diagnostics**. Repeat for each control you want to map.

Diagnostics report observed raw minima/maxima, a recent sample span and an axis trace. Span is only a center-jitter estimate when held still. No hardware polling-rate, true latency or calibrated circularity accuracy is claimed. Optional short stick trails are available in the main illustration; diagnostics provide a longer raw range trace. Some illustrated controls remain static as documented. Catalog expansion beyond the initial three is incomplete. No automatic model suggestion is provided for ambiguous IDs; manual selection is required.

## Assets and licensing

Original code, SVG artwork and screenshots: MIT, see LICENSE. React/React DOM, Vite, Tailwind, TypeScript and tooling retain their own licenses. Lucide icons use ISC. System fonts require no bundled font assets. Manufacturer photos were inspected as references only and are **not** redistributed or hotlinked. Manufacturer names are identification marks; this independent project has no endorsement or affiliation.
