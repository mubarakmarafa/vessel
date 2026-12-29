// Single-window M0 adapter. Blood owns the shader, clock, inputs and presentation.
#import <Foundation/Foundation.h>
#import <Metal/Metal.h>

uint64_t vessel_frame(const char *source, size_t length, float seconds, uint64_t count) {
    static id<MTLCommandQueue> queue;
    static id<MTLRenderPipelineState> points;
    static id<MTLComputePipelineState> post;
    static id<MTLTexture> field, previous;
    @autoreleasepool {
        NSError *error = nil;
        if (!queue) {
            id<MTLDevice> device = MTLCreateSystemDefaultDevice();
            queue = [device newCommandQueue];
            NSString *code = [[NSString alloc] initWithBytes:source length:length encoding:NSUTF8StringEncoding];
            id<MTLLibrary> lib = [device newLibraryWithSource:code options:nil error:&error];
            if (!lib) { NSLog(@"%@", error); return 0; }
            MTLRenderPipelineDescriptor *desc = [MTLRenderPipelineDescriptor new];
            desc.vertexFunction = [lib newFunctionWithName:@"spiral"];
            desc.fragmentFunction = [lib newFunctionWithName:@"dotInk"];
            MTLRenderPipelineColorAttachmentDescriptor *color = desc.colorAttachments[0];
            color.pixelFormat = MTLPixelFormatRGBA16Float;
            color.blendingEnabled = YES;
            color.destinationRGBBlendFactor = MTLBlendFactorOne;
            points = [device newRenderPipelineStateWithDescriptor:desc error:&error];
            post = [device newComputePipelineStateWithFunction:[lib newFunctionWithName:@"finish"] error:&error];
            MTLTextureDescriptor *d = [MTLTextureDescriptor texture2DDescriptorWithPixelFormat:color.pixelFormat
                width:1728 height:1080 mipmapped:NO];
            d.usage = MTLTextureUsageRenderTarget | MTLTextureUsageShaderRead;
            d.storageMode = MTLStorageModePrivate;
            field = [device newTextureWithDescriptor:d];
            if (!field || !post || !points) { NSLog(@"%@", error); return 0; }
        }
        // Give UI an immutable frame. Its queue can still be sampling earlier frames.
        MTLTextureDescriptor *out = [MTLTextureDescriptor texture2DDescriptorWithPixelFormat:MTLPixelFormatRGBA16Float
            width:field.width height:field.height mipmapped:NO];
        out.usage = MTLTextureUsageShaderRead | MTLTextureUsageShaderWrite;
        out.storageMode = MTLStorageModePrivate;
        id<MTLTexture> image = [queue.device newTextureWithDescriptor:out];
        if (!image) return 0;
        id<MTLCommandBuffer> cb = [queue commandBuffer];
        MTLRenderPassDescriptor *pass = [MTLRenderPassDescriptor renderPassDescriptor];
        pass.colorAttachments[0].texture = field;
        pass.colorAttachments[0].loadAction = MTLLoadActionClear;
        pass.colorAttachments[0].storeAction = MTLStoreActionStore;
        id<MTLRenderCommandEncoder> r = [cb renderCommandEncoderWithDescriptor:pass];
        [r setRenderPipelineState:points];
        [r setVertexBytes:&seconds length:sizeof(seconds) atIndex:0];
        [r drawPrimitives:MTLPrimitiveTypePoint vertexStart:0 vertexCount:1 instanceCount:count];
        [r endEncoding];
        id<MTLComputeCommandEncoder> c = [cb computeCommandEncoder];
        [c setComputePipelineState:post];
        [c setTexture:field atIndex:0];
        [c setTexture:previous ?: field atIndex:1];
        [c setTexture:image atIndex:2];
        [c setBytes:&seconds length:sizeof(seconds) atIndex:0];
        [c dispatchThreads:MTLSizeMake(field.width, field.height, 1) threadsPerThreadgroup:MTLSizeMake(16, 16, 1)];
        [c endEncoding];
        [cb commit];
        [cb waitUntilCompleted];
        if (cb.status != MTLCommandBufferStatusCompleted) { NSLog(@"%@", cb.error); return 0; }
        previous = image;
        return (uintptr_t)(__bridge void *)image;
    }
}
