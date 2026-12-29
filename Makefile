.PHONY: app run
app:
	blood build -o vessel
	mkdir -p Vessel.app/Contents/MacOS
	cp Info.plist Vessel.app/Contents/
	cp vessel Vessel.app/Contents/MacOS/
	codesign --force --sign - Vessel.app

run: app
	open Vessel.app
