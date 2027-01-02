# From the playground to the Mac

On [Vessel’s home page](https://vessel.mobys.world/), press **Play music** (the red waveform). The opening beat of *Undertow* sends a blue wake through Night Swim. Drag through the water to add your own ripples. Switch to Caldera to see the same bass hits open cracks in the lava.

**Pause music** leaves the scene moving. The music note beside the waveform opens the player. Use **Choose a file** to play a local track, or **Remove** to return to the silent preview. Your own music plays on this device and never uploads to the site.

## Try the same scene with a different input

In the [playground](https://vessel.mobys.world/#playground), choose a scene on the laptop. Tap an input or drag a cable between sockets. The monitor shows your patch running as a **Wallpaper**, **Screen saver** or on a **Second display**. You can interrupt the walkthrough at any point.

If music is playing on your first visit to the playground, it connects to the scene automatically. Otherwise choose **Music → Play music**. Change scenes to compare their responses. Connecting another input pauses the music. With **Screen saver** selected, **Setup guide** opens the Mac sharing instructions for music or agent activity.

**Make a player** demonstrates the Mac menu. To use your design, choose **Get .vessel** and open the downloaded board on a Mac with Vessel. It includes the connected graph. For a music board, play your own track and choose **Audio → System audio**. The demo soundtrack stays on the site.

- For a desktop, [save a wallpaper app](players.md#run-behind-finder-icons) in Vessel and open the app.
- For the lock screen, [export a screen saver](screen-saver.md#set-it-up), install the file, then select it in System Settings. In Preview 29, [Background meters](screen-saver.md#background-meters) can send music and local agent activity after you quit Vessel. You can also share from an open editor or wallpaper. The screen saver cannot read a live MIDI controller.
- For live visuals, choose **Pop out** on the Output node. Drag that window to another display or projector.

| Try | In the browser | In Vessel |
| --- | --- | --- |
| Wallpaper | Scrub through a day on Alpenglow. Choose **Now** to follow local time. | Use **Go live** on Time of Day. [Make a wallpaper](players.md#run-behind-finder-icons) to run it independently. |
| Agents | Fire sample calls and watch Cardinal flare. | Open **Agent activity** to [connect an agent](agent-activity.md) or try the demo. |
| Lo-fi projector | Choose After Hours, press **Play music** and expand the preview. | Enable system audio and play music. Send the Output window to your projector. |
| DJ set | Sweep Crossfade with the slider. In a browser with Web MIDI, choose **Use MIDI** and move one fader. | The mapped download remembers the controller number and channel. Use **Learn** on MIDI CC to change them. |

The [gallery](https://vessel.mobys.world/#boards) also offers the original example files. Open a scene to get its share link or a starting prompt for a remix.

## How the previews work

The site is static. The films and posters come from Vessel’s Metal renderer. A browser shader simulates local wakes, flow and light on the opening scenes. A 2D canvas provides simpler trails if WebGL 2 is unavailable. The playground seeks through 288 time samples for Alpenglow. For each of the other scenes it mixes two synchronized captures from one video. The full simulation runs on your Mac, so the live result can differ from the preview.

Web Audio measures the playing track's bass, mids and treble in real time. The demo downloads on request. Long local tracks stream from a temporary browser URL. Hiding the tab suspends playback. MIDI listens only after you ask, and only to controller changes. Leaving the playground disconnects MIDI. Tool calls are simulated. The page has no agent connection, microphone or system audio capture. Reduced motion and data saver start with still images.

### Soundtrack

*Undertow* is an original instrumental created for this site with Eleven Music 2.5. The 16-bar, 96 BPM loop has half a second of audio from the opposite end on each side to keep decoder padding outside playback. The site soundtrack is excluded from the repository's MIT license. See the [ElevenLabs music terms](https://elevenlabs.io/music-terms). Use your own soundtrack for other projects.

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

Check that loading the page makes no audio request. Start the demo and follow the beat through a loop and a scene change. Scroll into the playground and switch inputs. Pause the music, hide the page and return. It should stay silent. Try a local track, remove it and restart the demo. Block the demo request and verify that retry and local playback still work.

For a repeatable playback check, build the site with `sh tools/site-build.sh`. The optional test below serves the build from disk inside Chromium and WebKit, silences the speakers after the analyser, and counts the actual cable pulses. Expect about 64 pulses per 40-second loop and one audio request per browser.

```sh
npm install --prefix .build/music-test --no-save playwright-core
.build/music-test/node_modules/.bin/playwright-core install chromium webkit
NODE_PATH="$PWD/.build/music-test/node_modules" node --test tools/site-music.mjs
```

In the playground, scroll in while the walkthrough is running and check that the pointer touches the sockets and Save button. Switch destinations without resetting the input, download all four scenes with each of the four inputs, and test the cables in both directions. With Reduce Motion on, check that the graph starts ready for manual use.

On a phone, expand a scene and wait for the controls to fade. Tap where a thumbnail or the download button used to be. The first tap should reveal the controls and the second should activate the choice. On a keyboard, Tab and Shift-Tab should cycle through the expanded view, and Escape should return focus to the expand button.
