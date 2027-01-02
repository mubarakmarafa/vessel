.PHONY: app run check package
SIGN_IDENTITY ?= -
UPDATES ?= 0
SCREEN_SAVER ?= 1
# Keep the framework symlinks outside Blood’s package scan.
BUNDLE := $(if $(filter 1,$(UPDATES)),.build/dist/Vessel.app,Vessel.app)
SIGN_FLAGS = $(if $(filter -,$(SIGN_IDENTITY)),,--options runtime --timestamp)
MIN_OS := $(shell plutil -extract LSMinimumSystemVersion raw Info.plist)
LOGIN_ITEM = $(BUNDLE)/Contents/Library/LoginItems/Vessel Meters.app
ARCHIVE := Vessel-macOS-arm64.zip

# Asset Catalogs preserve the layered icon on new macOS versions. Keep the
# Command Line Tools build working via a flattened Icon Composer export.
ASSET_COMPILER ?= $(shell xcrun --find actool 2>/dev/null)
app: .build/Board.icns
	blood build -o vessel
	# Only sign files produced by this build, including when switching icon tools.
	rm -rf $(BUNDLE) .build/icons
	mkdir -p $(BUNDLE)/Contents/MacOS $(BUNDLE)/Contents/Resources .build/icons
	cp Info.plist $(BUNDLE)/Contents/
	cp .build/Board.icns $(BUNDLE)/Contents/Resources/
	mkdir -p $(BUNDLE)/Contents/Resources/skills/vessel-graphs/agents
	cp skills/vessel-graphs/SKILL.md $(BUNDLE)/Contents/Resources/skills/vessel-graphs/
	cp skills/vessel-graphs/agents/openai.yaml $(BUNDLE)/Contents/Resources/skills/vessel-graphs/agents/
	mkdir -p $(BUNDLE)/Contents/Resources/examples/modeling
	cp examples/modeling/*.vessel $(BUNDLE)/Contents/Resources/examples/modeling/
	mkdir -p $(BUNDLE)/Contents/Resources/examples/previews
	cp examples/previews/*.jpg $(BUNDLE)/Contents/Resources/examples/previews/
	cp LICENSE docs/central-licence.md docs/icons.md docs/plankton-license.txt assets/PrivacyInfo.xcprivacy $(BUNDLE)/Contents/Resources/
	@if test -n "$(ASSET_COMPILER)" && "$(ASSET_COMPILER)" --compile "$(CURDIR)/.build/icons" \
	  --platform macosx --minimum-deployment-target "$(MIN_OS)" --app-icon AppIcon \
	  --output-partial-info-plist "$(CURDIR)/.build/icons/Info.plist" --output-format human-readable-text "$(CURDIR)/assets/AppIcon.icon" && \
	  test -s .build/icons/AppIcon.icns && test -s .build/icons/Assets.car; then \
	  cp .build/icons/AppIcon.icns .build/icons/Assets.car $(BUNDLE)/Contents/Resources/ && \
	  plutil -replace CFBundleIconName -string AppIcon $(BUNDLE)/Contents/Info.plist; \
	else \
	  echo "Using the flattened app icon (Icon Composer compilation unavailable)"; \
	  $(MAKE) .build/AppIcon.icns && cp .build/AppIcon.icns $(BUNDLE)/Contents/Resources/; \
	fi
	cp vessel $(BUNDLE)/Contents/MacOS/
ifeq ($(SCREEN_SAVER),1)
	mkdir -p "$(LOGIN_ITEM)/Contents/MacOS" "$(LOGIN_ITEM)/Contents/Resources"
	cp tools/Meters.plist "$(LOGIN_ITEM)/Contents/Info.plist"
	@set -e; for key in CFBundleShortVersionString CFBundleVersion LSMinimumSystemVersion; do \
		plutil -insert "$$key" -string "$$(plutil -extract "$$key" raw Info.plist)" "$(LOGIN_ITEM)/Contents/Info.plist"; \
	done
	$(MAKE) .build/Meters.icns
	cp .build/Meters.icns "$(LOGIN_ITEM)/Contents/Resources/AppIcon.icns"
	tools/meters.sh "$(LOGIN_ITEM)/Contents/MacOS/VesselMeters"
	# The helper has its own hardened runtime and receives Core Audio input from its playback tap.
	codesign --force --sign "$(SIGN_IDENTITY)" $(SIGN_FLAGS) --entitlements Vessel.entitlements "$(LOGIN_ITEM)"
	codesign --verify --strict "$(LOGIN_ITEM)"
	mkdir -p $(BUNDLE)/Contents/Helpers
	tools/saver.sh --engine $(BUNDLE)/Contents/Helpers/VesselSaver
	codesign --force --sign "$(SIGN_IDENTITY)" $(SIGN_FLAGS) --identifier com.mubarakmarafa.vessel.saver-engine $(BUNDLE)/Contents/Helpers/VesselSaver
endif
ifeq ($(UPDATES),1)
	tools/embed-updates.sh $(BUNDLE) "$(SIGN_IDENTITY)"
endif
	codesign --force --sign "$(SIGN_IDENTITY)" $(SIGN_FLAGS) --entitlements Vessel.entitlements $(BUNDLE)
	codesign --verify --strict $(BUNDLE)

.build/Board.png: assets/Board.svg
	mkdir -p .build
	sips -s format png "$<" --out "$@" >/dev/null

.build/Meters.icns: assets/AppIcon.png
.build/Meters.icns: sizes = 16 32 128
.build/AppIcon.icns .build/Board.icns: sizes = 16 32 128 256 512
.build/AppIcon.icns: assets/AppIcon.png
.build/Board.icns: .build/Board.png
.build/AppIcon.icns .build/Board.icns .build/Meters.icns:
	mkdir -p $(@:.icns=.iconset)
	@set -e; for size in $(sizes); do \
		sips -z $$size $$size "$<" --out "$(@:.icns=.iconset)"/icon_$${size}x$${size}.png >/dev/null; \
		double=$$((size * 2)); \
		sips -z $$double $$double "$<" --out "$(@:.icns=.iconset)"/icon_$${size}x$${size}@2x.png >/dev/null; \
	done
	iconutil --convert icns --output "$@" "$(@:.icns=.iconset)"

run: app
	open $(BUNDLE)

check:
	blood check
	blood lint
	blood test

# Verify the actual payload before replacing the previous local preview.
package: app
	@set -eu; stage=$$(mktemp -d .build/preview.XXXXXX); trap 'rm -rf "$$stage"' EXIT; \
	ditto -c -k --keepParent --norsrc --noextattr --noacl $(BUNDLE) "$$stage/$(ARCHIVE)"; \
	ditto -x -k "$$stage/$(ARCHIVE)" "$$stage/Extracted Preview"; \
	app="$$stage/Extracted Preview/Vessel.app"; bin="$$app/Contents/MacOS/vessel"; \
	codesign --verify --deep --strict "$$app"; \
	if test "$(SCREEN_SAVER)" = 1; then \
	  test -x "$$app/Contents/Helpers/VesselSaver"; \
	  login="$$app/Contents/Library/LoginItems/Vessel Meters.app"; \
	  test -x "$$login/Contents/MacOS/VesselMeters"; \
	  codesign --verify --strict "$$login"; \
	  test "$$(codesign -d --xml --entitlements - "$$login" 2>/dev/null | plutil -convert json -o - -)" = '{"com.apple.security.device.audio-input":true}'; \
	  test -n "$$(plutil -extract NSAudioCaptureUsageDescription raw "$$login/Contents/Info.plist")"; \
	  if plutil -extract NSMicrophoneUsageDescription raw "$$login/Contents/Info.plist" >/dev/null 2>&1; then exit 1; fi; \
	  test "$$(plutil -extract CFBundleIdentifier raw "$$login/Contents/Info.plist")" = com.mubarakmarafa.vessel.meters; \
	  test "$$(plutil -extract CFBundleVersion raw "$$login/Contents/Info.plist")" = "$$(plutil -extract CFBundleVersion raw "$$app/Contents/Info.plist")"; \
	  test "$$(otool -l "$$login/Contents/MacOS/VesselMeters" | awk '$$1=="minos" {print $$2}')" = "$(MIN_OS)"; \
	fi; \
	test -s "$$app/Contents/Resources/Board.icns"; \
	if test "$(UPDATES)" = 1; then \
	  test -s "$$app/Contents/Resources/Sparkle-LICENSE.txt"; \
	  test -x "$$app/Contents/Frameworks/Sparkle.framework/Sparkle"; \
	  test "$$(plutil -extract SURequireSignedFeed raw "$$app/Contents/Info.plist")" = true; \
	fi; \
	for resource in examples/modeling/*.vessel examples/previews/*.jpg AppIcon.icns LICENSE PrivacyInfo.xcprivacy central-licence.md icons.md plankton-license.txt skills/vessel-graphs/SKILL.md skills/vessel-graphs/agents/openai.yaml; do test -s "$$app/Contents/Resources/$$resource" || exit 1; done; \
	test -x "$$bin" || exit 1; \
	test "$$(lipo -archs "$$bin")" = arm64 || { echo "Expected an arm64 app" >&2; exit 1; }; \
	test "$$(otool -l "$$bin" | awk '$$1=="minos" {print $$2}')" = "$(MIN_OS)" || \
	  { echo "Mach-O and Info.plist deployment targets differ" >&2; exit 1; }; \
	mv "$$stage/$(ARCHIVE)" .build/
	cd .build && shasum -a 256 $(ARCHIVE) > $(ARCHIVE).sha256 && shasum -a 256 -c $(ARCHIVE).sha256
