// ScreenSaver.framework looks up a named Objective-C subclass before it can
// call Blood. Each exported bundle registers its own class, even if the host
// has already loaded a different Vessel board. All rendering stays in Blood.
#import <ScreenSaver/ScreenSaver.h>
#import <objc/runtime.h>
#import <dlfcn.h>
#include "saver.h"

static char sessionKey, imageKey, pendingKey;
// The system host can retain full-size views without calling stopAnimation.
// A dismissal is only a stop hint. Never exit the host or act on its payload.
static NSString *const dismissal = @"com.apple.screensaver.willstop";

static void dismissed(ScreenSaverView *view, SEL sel, NSNotification *notice) {
    if (!view.isPreview) [view stopAnimation];
}

static NSBundle *module(void) {
    Dl_info info;
    if (!dladdr((void *)module, &info)) return nil;
    NSURL *url = [NSURL fileURLWithFileSystemRepresentation:info.dli_fname isDirectory:NO relativeToURL:nil];
    for (int i = 0; i < 3; ++i) url = url.URLByDeletingLastPathComponent;
    return [NSBundle bundleWithURL:url];
}

static uint64_t session(ScreenSaverView *view) {
    return [objc_getAssociatedObject(view, &sessionKey) unsignedLongLongValue];
}

static void parent(ScreenSaverView *view, SEL sel) {
    IMP method = class_getMethodImplementation(ScreenSaverView.class, sel);
    ((void (*)(id, SEL))method)(view, sel);
}

static void openSession(ScreenSaverView *view, BOOL lowPower) {
    const char *path = module().resourcePath.fileSystemRepresentation;
    // Pass actual pixels, including Retina backing scale. Blood chooses
    // the render budget and returns the bitmap size for this particular view.
    NSSize size = [view convertRectToBacking:view.bounds].size;
    BOOL full = !view.isPreview && !lowPower && view.window && size.width >= 1 && size.height >= 1
        && size.width <= 16384 && size.height <= 16384;
    uint64_t width = full ? llround(size.width) : 0, height = full ? llround(size.height) : 0;
    uint64_t handle = path ? vessel_saver_open(path, view.isPreview, &width, &height) : 0;
    if (handle) {
        NSBitmapImageRep *image = [[NSBitmapImageRep alloc] initWithBitmapDataPlanes:NULL
            pixelsWide:width pixelsHigh:height bitsPerSample:8 samplesPerPixel:4
            hasAlpha:YES isPlanar:NO colorSpaceName:NSDeviceRGBColorSpace
            bytesPerRow:width * 4 bitsPerPixel:32];
        if (image.bitmapData) {
            memset(image.bitmapData, 0, image.bytesPerRow * image.pixelsHigh);
            objc_setAssociatedObject(view, &sessionKey, @(handle), OBJC_ASSOCIATION_RETAIN_NONATOMIC);
            objc_setAssociatedObject(view, &imageKey, image, OBJC_ASSOCIATION_RETAIN_NONATOMIC);
        } else vessel_saver_close(handle);
        [image release];
    }
    if (!session(view)) { view.needsDisplay = YES; return; }
}

static void start(ScreenSaverView *view, SEL sel) {
    if (session(view) || objc_getAssociatedObject(view, &pendingKey)) return;
    BOOL lowPower = NSProcessInfo.processInfo.lowPowerModeEnabled;
    // A host may start its timer before assigning the screen. Wait for
    // backing pixels instead of locking the view to the small fallback.
    if (!view.isPreview && !lowPower && (!view.window || NSIsEmptyRect(view.bounds)))
        objc_setAssociatedObject(view, &pendingKey, @YES, OBJC_ASSOCIATION_RETAIN_NONATOMIC);
    else openSession(view, lowPower);
    if (!view.isPreview) [NSDistributedNotificationCenter.defaultCenter addObserver:view
        selector:sel_registerName("vesselDismissed:") name:dismissal object:nil
        suspensionBehavior:NSNotificationSuspensionBehaviorDeliverImmediately];
    view.animationTimeInterval = lowPower ? 1 : 1.0 / 15;
    parent(view, sel);
}

static void stop(ScreenSaverView *view, SEL sel) {
    [NSDistributedNotificationCenter.defaultCenter removeObserver:view name:dismissal object:nil];
    objc_setAssociatedObject(view, &pendingKey, nil, OBJC_ASSOCIATION_ASSIGN);
    uint64_t handle = session(view);
    if (handle) {
        objc_setAssociatedObject(view, &sessionKey, nil, OBJC_ASSOCIATION_ASSIGN);
        objc_setAssociatedObject(view, &imageKey, nil, OBJC_ASSOCIATION_ASSIGN);
        vessel_saver_close(handle);
    }
    parent(view, sel);
}

static void animate(ScreenSaverView *view, SEL sel) {
    if (objc_getAssociatedObject(view, &pendingKey) && view.window && !NSIsEmptyRect(view.bounds)) {
        objc_setAssociatedObject(view, &pendingKey, nil, OBJC_ASSOCIATION_ASSIGN);
        openSession(view, NO);
    }
    uint64_t handle = session(view);
    if (!handle) return;
    @autoreleasepool {
        NSNumber *screen = view.window.screen.deviceDescription[@"NSScreenNumber"];
        bool awake = screen && CGDisplayIsActive(screen.unsignedIntValue);
        NSBitmapImageRep *image = objc_getAssociatedObject(view, &imageKey);
        if (vessel_saver_frame(handle, awake, image.bitmapData, image.bytesPerRow * image.pixelsHigh))
            view.needsDisplay = YES;
    }
}

static void draw(ScreenSaverView *view, SEL sel, NSRect dirty) {
    NSBitmapImageRep *image = objc_getAssociatedObject(view, &imageKey);
    // The preview host can ask for a still before starting its timer.
    // The first completed Metal frame replaces the clear bitmap with
    // opaque RGBA pixels. Resolve the poster from this plug-in's bundle.
    if (view.isPreview && (!image || !image.bitmapData[3])) {
        NSImage *poster = [module() imageForResource:@"thumbnail"];
        if (poster) {
            CGFloat fit = MAX(NSWidth(view.bounds) / poster.size.width, NSHeight(view.bounds) / poster.size.height);
            NSRect frame = NSMakeRect(0, 0, fit * poster.size.width, fit * poster.size.height);
            [poster drawInRect:SSCenteredRectInRect(frame, view.bounds)];
            return;
        }
    }
    if (!image) {
        [NSColor.blackColor setFill];
        NSRectFill(dirty);
        return;
    }
    NSRect bounds = view.bounds;
    CGFloat scale = MAX(bounds.size.width / image.pixelsWide, bounds.size.height / image.pixelsHigh);
    NSRect frame = NSMakeRect(0, 0, scale * image.pixelsWide, scale * image.pixelsHigh);
    [image drawInRect:SSCenteredRectInRect(frame, bounds)];
}

static void override(Class cls, SEL sel, IMP implementation) {
    Method base = class_getInstanceMethod(ScreenSaverView.class, sel);
    class_addMethod(cls, sel, implementation, method_getTypeEncoding(base));
}

__attribute__((constructor)) static void registerView(void) {
    @autoreleasepool {
        NSString *name = [module() objectForInfoDictionaryKey:@"NSPrincipalClass"];
        if (![name hasPrefix:@"VesselScreenSaverView_"]) return;
        Class cls = objc_allocateClassPair(ScreenSaverView.class, name.UTF8String, 0);
        if (!cls) return;
        class_addMethod(cls, sel_registerName("vesselDismissed:"), (IMP)dismissed, "v@:@");
        override(cls, @selector(startAnimation), (IMP)start);
        override(cls, @selector(stopAnimation), (IMP)stop);
        override(cls, @selector(dealloc), (IMP)stop);
        override(cls, @selector(animateOneFrame), (IMP)animate);
        override(cls, @selector(drawRect:), (IMP)draw);
        objc_registerClassPair(cls);
    }
}
