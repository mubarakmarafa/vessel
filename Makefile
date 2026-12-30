.PHONY: app run check package
SIGN_IDENTITY ?= -
SIGN_FLAGS = $(if $(filter -,$(SIGN_IDENTITY)),,--options runtime --timestamp)
MIN_OS := $(shell plutil -extract LSMinimumSystemVersion raw Info.plist)
ARCHIVE := Vessel-macOS-arm64.zip

# Asset Catalogs preserve the layered icon on new macOS versions. Keep the
# Command Line Tools build working via a flattened Icon Composer export.
ASSET_COMPILER ?= $(shell xcrun --find actool 2>/dev/null)
app:
	blood build -o vessel
	# Only sign files produced by this build, including when switching icon tools.
	rm -rf Vessel.app .build/icons
	mkdir -p Vessel.app/Contents/MacOS Vessel.app/Contents/Resources .build/icons
	cp Info.plist Vessel.app/Contents/
	mkdir -p Vessel.app/Contents/Resources/skills/vessel-graphs/agents
	cp skills/vessel-graphs/SKILL.md Vessel.app/Contents/Resources/skills/vessel-graphs/
	cp skills/vessel-graphs/agents/openai.yaml Vessel.app/Contents/Resources/skills/vessel-graphs/agents/
	cp LICENSE docs/central-licence.md docs/icons.md Vessel.app/Contents/Resources/
	@if test -n "$(ASSET_COMPILER)" && "$(ASSET_COMPILER)" --compile "$(CURDIR)/.build/icons" \
	  --platform macosx --minimum-deployment-target "$(MIN_OS)" --app-icon AppIcon \
	  --output-partial-info-plist "$(CURDIR)/.build/icons/Info.plist" --output-format human-readable-text "$(CURDIR)/assets/AppIcon.icon" && \
	  test -s .build/icons/AppIcon.icns && test -s .build/icons/Assets.car; then \
	  cp .build/icons/AppIcon.icns .build/icons/Assets.car Vessel.app/Contents/Resources/ && \
	  plutil -replace CFBundleIconName -string AppIcon Vessel.app/Contents/Info.plist; \
	else \
	  echo "Using the flattened app icon (Icon Composer compilation unavailable)"; \
	  $(MAKE) .build/AppIcon.icns && cp .build/AppIcon.icns Vessel.app/Contents/Resources/; \
	fi
	cp vessel Vessel.app/Contents/MacOS/
	codesign --force --sign "$(SIGN_IDENTITY)" $(SIGN_FLAGS) --entitlements Vessel.entitlements Vessel.app
	codesign --verify --strict Vessel.app

.build/AppIcon.icns: assets/AppIcon.png
	mkdir -p .build/AppIcon.iconset
	@set -e; for size in 16 32 128 256 512; do \
		sips -z $$size $$size "$<" --out .build/AppIcon.iconset/icon_$${size}x$${size}.png >/dev/null; \
		double=$$((size * 2)); \
		sips -z $$double $$double "$<" --out .build/AppIcon.iconset/icon_$${size}x$${size}@2x.png >/dev/null; \
	done
	iconutil --convert icns --output "$@" .build/AppIcon.iconset

run: app
	open Vessel.app

check:
	blood check
	blood lint
	blood test

# Verify the actual payload before replacing the previous local preview.
package: app
	@set -eu; stage=$$(mktemp -d .build/preview.XXXXXX); trap 'rm -rf "$$stage"' EXIT; \
	ditto -c -k --keepParent --norsrc --noextattr --noacl Vessel.app "$$stage/$(ARCHIVE)"; \
	ditto -x -k "$$stage/$(ARCHIVE)" "$$stage/Extracted Preview"; \
	app="$$stage/Extracted Preview/Vessel.app"; bin="$$app/Contents/MacOS/vessel"; \
	codesign --verify --strict "$$app"; \
	for resource in AppIcon.icns LICENSE central-licence.md icons.md skills/vessel-graphs/SKILL.md skills/vessel-graphs/agents/openai.yaml; do test -s "$$app/Contents/Resources/$$resource" || exit 1; done; \
	test -x "$$bin" || exit 1; \
	test "$$(lipo -archs "$$bin")" = arm64 || { echo "Expected an arm64 app" >&2; exit 1; }; \
	test "$$(otool -l "$$bin" | awk '$$1=="minos" {print $$2}')" = "$(MIN_OS)" || \
	  { echo "Mach-O and Info.plist deployment targets differ" >&2; exit 1; }; \
	mv "$$stage/$(ARCHIVE)" .build/
	cd .build && shasum -a 256 $(ARCHIVE) > $(ARCHIVE).sha256 && shasum -a 256 -c $(ARCHIVE).sha256
