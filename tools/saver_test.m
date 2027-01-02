// Local host for animated test boards. No windows are shown and nothing is installed.
#import <ScreenSaver/ScreenSaver.h>
#import <objc/runtime.h>

static NSData *picture(ScreenSaverView *view) {
    NSBitmapImageRep *bitmap = [[NSBitmapImageRep alloc] initWithBitmapDataPlanes:NULL
        pixelsWide:320 pixelsHigh:200 bitsPerSample:8 samplesPerPixel:4 hasAlpha:YES
        isPlanar:NO colorSpaceName:NSDeviceRGBColorSpace bytesPerRow:1280 bitsPerPixel:32];
    [NSGraphicsContext saveGraphicsState];
    NSGraphicsContext.currentContext = [NSGraphicsContext graphicsContextWithBitmapImageRep:bitmap];
    [view drawRect:view.bounds];
    [NSGraphicsContext restoreGraphicsState];
    return [NSData dataWithBytes:bitmap.bitmapData length:1280 * 200];
}

static size_t changed(NSData *a, NSData *b) {
    const uint8_t *x = a.bytes, *y = b.bytes;
    size_t count = 0;
    for (size_t i = 0; i < a.length; i += 4)
        if (x[i] != y[i] || x[i+1] != y[i+1] || x[i+2] != y[i+2]) ++count;
    return count;
}

// Read each representation independently. NSImage normally combines the
// two, which would mask an accidental copy of the 1x file at both scales.
static BOOL artwork(NSBundle *bundle) {
    for (int scale = 1; scale <= 2; ++scale) {
        NSURL *url = [bundle URLForResource:(scale == 1 ? @"thumbnail" : @"thumbnail@2x") withExtension:@"png"];
        NSData *data = url ? [NSData dataWithContentsOfURL:url] : nil;
        NSBitmapImageRep *bitmap = data ? [NSBitmapImageRep imageRepWithData:data] : nil;
        if (bitmap.pixelsWide != 90*scale || bitmap.pixelsHigh != 58*scale) return NO;
    }
    return YES;
}

static BOOL exercise(Class cls, BOOL preview) {
    NSRect frame = NSMakeRect(0, 0, 320, 200);
    NSWindow *window = [[NSWindow alloc] initWithContentRect:frame styleMask:NSWindowStyleMaskBorderless
        backing:NSBackingStoreBuffered defer:NO];
    ScreenSaverView *view = [[cls alloc] initWithFrame:frame isPreview:preview];
    window.contentView = view;
    if (!view || !window.screen || view.isPreview != preview) return NO;
    NSData *empty = picture(view);
    if (preview && !changed(empty, [NSMutableData dataWithLength:empty.length])) {
        fprintf(stderr, "Missing still before the first preview frame.\n");
        return NO;
    }
    [view startAnimation];
    [view animateOneFrame];
    NSData *first = picture(view);
    // Let the framework's actual timer deliver further frames.
    [NSRunLoop.currentRunLoop runUntilDate:[NSDate dateWithTimeIntervalSinceNow:view.animationTimeInterval * 2.5]];
    NSData *next = picture(view);
    size_t visible = changed(empty, first), moving = changed(first, next);
    printf("  %s  %zu visible pixels, %zu changed of 64000\n", preview ? "preview" : "full", visible, moving);
    if (!visible || !moving || !view.isAnimating) return NO;
    window.contentView = nil;
    [view animateOneFrame];
    if (changed(next, picture(view))) return NO;
    window.contentView = view;
    // Simulate dismissal on this view only. A real distributed notification
    // would also affect unrelated savers in this login session.
    if (preview) [view stopAnimation];
    else {
        SEL hint = sel_registerName("vesselDismissed:");
        if (![view respondsToSelector:hint]) return NO;
        ((void (*)(id,SEL,id))[view methodForSelector:hint])(view,hint,nil);
    }
    [view animateOneFrame];
    if (view.isAnimating || changed(empty, picture(view))) return NO;
    if (!preview) window.contentView = nil;
    [view startAnimation];
    if (!preview) {
        [view animateOneFrame];
        if (changed(empty, picture(view))) return NO;
        window.contentView = view;
    }
    [view animateOneFrame];
    BOOL restarted = changed(empty, picture(view)) > 0;
    [view stopAnimation];
    return restarted;
}

int main(int argc, char **argv) {
    @autoreleasepool {
        [NSApplication sharedApplication];
        [NSApp setActivationPolicy:NSApplicationActivationPolicyProhibited];
        for (int i = 1; i < argc; ++i) {
            NSBundle *bundle = [NSBundle bundleWithURL:[NSURL fileURLWithPath:@(argv[i])]];
            NSError *error = nil;
            if (![bundle loadAndReturnError:&error]) { NSLog(@"%@", error); return 2; }
            Class cls = bundle.principalClass;
            if (![cls isSubclassOfClass:ScreenSaverView.class] ||
                ![NSStringFromClass(cls) isEqual:[bundle objectForInfoDictionaryKey:@"NSPrincipalClass"]]) return 3;
            printf("%s\n", class_getName(cls));
            if (!artwork(bundle)) {
                fprintf(stderr, "Missing or incorrectly sized screen saver thumbnails.\n");
                return 5;
            }
            if (!exercise(cls, YES) || !exercise(cls, NO)) {
                fprintf(stderr, "Expected an animated board, a clean stop and a successful restart.\n");
                return 4;
            }
        }
    }
    return argc < 2;
}
