.PHONY: app run check package
SIGN_IDENTITY ?= -
SIGN_FLAGS = $(if $(filter -,$(SIGN_IDENTITY)),,--options runtime --timestamp)

# Asset Catalogs preserve the layered icon on new macOS versions. Keep the
# Command Line Tools build working via a flattened Icon Composer export.
ASSET_COMPILER ?= $(shell xcrun --find actool 2>/dev/null)
app:
	blood build -o vessel
	mkdir -p Vessel.app/Contents/MacOS Vessel.app/Contents/Resources
	cp Info.plist Vessel.app/Contents/
	@mkdir -p .build/icons
	@if test -n "$(ASSET_COMPILER)" && "$(ASSET_COMPILER)" --compile "$(CURDIR)/.build/icons" \
	  --platform macosx --minimum-deployment-target 15.0 --app-icon AppIcon \
	  --output-partial-info-plist "$(CURDIR)/.build/icons/Info.plist" --output-format human-readable-text "$(CURDIR)/assets/AppIcon.icon"; then \
	  cp .build/icons/AppIcon.icns .build/icons/Assets.car Vessel.app/Contents/Resources/ && \
	  plutil -replace CFBundleIconName -string AppIcon Vessel.app/Contents/Info.plist; \
	else \
	  echo "Using the flattened app icon (Icon Composer compilation unavailable)"; \
	  rm -f Vessel.app/Contents/Resources/Assets.car; \
	  $(MAKE) .build/AppIcon.icns && cp .build/AppIcon.icns Vessel.app/Contents/Resources/; \
	fi
	cp vessel Vessel.app/Contents/MacOS/
	codesign --force --sign "$(SIGN_IDENTITY)" $(SIGN_FLAGS) Vessel.app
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

package: app
	ditto -c -k --keepParent Vessel.app .build/Vessel-macOS-arm64.zip
