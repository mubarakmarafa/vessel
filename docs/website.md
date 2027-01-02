# From the playground to the Mac

On [Vessel’s home page](https://vessel.mobys.world/), drag through the water in Night Swim or choose another scene. **Add music** lets a local audio file drive the effects. Closing the music panel keeps the track playing. Reopen it to pause, change or remove the track.

## Try the same scene with a different input

In the [playground](https://vessel.mobys.world/#playground), choose a use case. Click an input or drag a cable to the preview. **Save patch** downloads the current pairing. Open the file on a Mac with Vessel to edit the whole graph. The file contains the graph, without the track, live device data or a recording of the performance.

| Try | In the browser | In Vessel |
| --- | --- | --- |
| Wallpaper | Scrub through a day on Alpenglow. Choose **Now** to follow local time. | Use **Go live** on Time of Day. [Make a wallpaper](players.md#run-behind-finder-icons) to run it independently. |
| Agents | Fire sample calls and watch Cardinal flare. | Open **Agent activity** to [connect an agent](agent-activity.md) or try the demo. |
| Lo-fi projector | Try the demo beat, add a track and expand After Hours. | Enable system audio and play music. Send the Output window to your projector. |
| DJ set | Sweep Crossfade with the slider. In a browser with Web MIDI, choose **Use MIDI** and move one fader. | The mapped download remembers the controller number and channel. Use **Learn** on MIDI CC to change them. |

The [gallery](https://vessel.mobys.world/#boards) also offers the original example files. Open a scene to get its share link or a starting prompt for a remix.

## How the previews work

The site is static. The films and posters come from Vessel’s Metal renderer. A browser shader simulates local wakes, flow and light on the opening scenes. A 2D canvas provides simpler trails if WebGL 2 is unavailable. The playground seeks through 288 time samples for Alpenglow. For each of the other scenes it mixes two synchronized captures from one video. The full simulation runs on your Mac, so the live result can differ from the preview.

Web Audio analyzes a file selected on this device. MIDI listens only after you ask, and only to controller changes. Leaving the playground disconnects MIDI. Tool calls are simulated. The page has no agent connection, microphone or system audio capture. Reduced motion and data saver start with still images.

## Mac installer

The [price on the site](https://vessel.mobys.world/#pricing) is for the signed Mac installer. The gallery and playground downloads are free. Existing users can [update within Vessel](updates.md). The site never hosts the disk image or asks for payment details.

Use a one-time USD 19 product in Polar. Attach the verified DMG as a [File Downloads benefit](https://polar.sh/docs/features/benefits/file-downloads) and keep the standard confirmation page so buyers can retrieve it. Test the file and benefit in [sandbox](https://polar.sh/docs/integrate/sandbox) before launch. Check the product, delivery, price and [account review](https://polar.sh/docs/merchant-of-record/review-checklist) in production.

Copy the reusable production [Checkout Link](https://polar.sh/docs/features/checkout/links) for that product. From the project root, run `pbpaste | node tools/site-checkout.mjs --enable`. This replaces the availability message with a plain HTML link. Review the diff, open the link to check the offer, then commit and publish. Use `node tools/site-checkout.mjs --pause` to restore the message. Only the public link belongs in the repo. Keep session URLs, API keys and customer details out of the site.

### When a new Mac build ships

Keep the checkout link and the existing **Vessel for Mac installer** benefit. [Existing customers get newly enabled files](https://polar.sh/docs/features/benefits/file-downloads) through their Customer Portal. In **Catalog → Benefits**, either add the signed and notarized installer to that benefit or use the release tool below. Compare the upload against the local release, then switch the active file. Disable the previous upload so it remains available for rollback.

On the release Mac, use Node 22 or later. Keep a local JSON configuration outside the site and Git with two fields, `organization` and `benefit`, containing the corresponding IDs. Store the [organization token](https://polar.sh/docs/integrate/oat) as a generic password in your login Keychain under service `world.mobys.vessel.polar`, account `Vessel-releases`, with file and benefit write scopes. Never embed the token in the site, a board, command arguments or the JSON configuration.

Set `config`, `old` and `new` to the local configuration and installer paths. Both DMGs need the corresponding `.dmg.sha256` file. Run each step separately.

```sh
node --test tools/store-release.test.mjs
node tools/store-release.mjs status "$config" "$old"
node tools/store-release.mjs upload "$config" "$old" "$new"
```

Upload verifies the Mac signatures, notarization and file checksums. It does not attach a new file to the benefit. Verify the Sparkle ZIP contains the same app as the mounted DMG before updating the store. When ready, activate the verified file and check the result.

```sh
node tools/store-release.mjs activate "$config" "$old" "$new"
node tools/store-release.mjs status "$config" "$new"
```

Activation rechecks the benefit and changes the file toggles together. After an interrupted request, read the active status before trying again. To restore the previous download, reverse the two paths in the activation command. This does not downgrade any installed apps. The script never deletes files, creates products or changes prices.

Update the version on the site to match the enabled installer. Publish the [Sparkle update](updates.md#publishing-a-release) from the same signed app. Updating the storefront alone does not update installed copies.

### Domain checks

Keep the explicit `vessel` CNAME pointing to the target recommended by Vercel. A [Polar verification record](https://polar.sh/docs/features/domains) at `_polar-challenge.vessel` creates a DNS name below `vessel`, which stops the parent wildcard from supplying the site's address. After a change, check both records against the authoritative servers and a public resolver before checking HTTPS. A cached IP can hide a broken record.

## Updating the site

Vercel builds [vessel.mobys.world](https://vessel.mobys.world/) from `main` using [the static site build](../tools/site-build.sh). The build validates the boards, playground and checkout before copying only the public site assets into `.build/site/`. To reproduce it, run `sh tools/site-build.sh` from the repo root. The app, installer and updates use separate release paths. [GitHub Pages](https://mubarakmarafa.github.io/vessel/) still serves the full `docs/` tree, including the original trailer links.

After editing an example, refresh gallery copies with `tools/site-boards.sh --write` and regenerate playground variants with `node tools/site-patches.mjs --write`. Check the node IDs and port labels if a source board has changed. Update the matching silent MP4 and WebP previews when the art changes.

Run these checks from the project root before publishing.

```sh
tools/site-boards.sh --check
node tools/site-patches.mjs --check
node tools/site-checkout.mjs --check
```

The first check compares every gallery download with its source. The second checks the generated graphs and the scene, input and media references used at runtime. Open each changed download in Vessel and verify the input with a quiet and an active signal.

On a phone, expand a scene and wait for the controls to fade. Tap where a thumbnail or the download button used to be. The first tap should reveal the controls and the second should activate the choice. On a keyboard, Tab and Shift-Tab should cycle through the expanded view, and Escape should return focus to the expand button.
