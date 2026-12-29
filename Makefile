.PHONY: app run check package
SIGN_IDENTITY ?= -
SIGN_FLAGS = $(if $(filter -,$(SIGN_IDENTITY)),,--options runtime --timestamp)

app: .build/AppIcon.icns
	blood build -o vessel
	mkdir -p Vessel.app/Contents/MacOS Vessel.app/Contents/Resources
	cp Info.plist Vessel.app/Contents/
	cp .build/AppIcon.icns Vessel.app/Contents/Resources/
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
