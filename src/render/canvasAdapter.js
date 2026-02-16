import { createCanvas, Image, CanvasRenderingContext2D } from 'canvas';
import gl from 'gl';
import { JSDOM } from 'jsdom';

// Create a minimal DOM environment
const dom = new JSDOM('<!DOCTYPE html><html><body></body></html>');
const { window } = dom;
const { document } = window;

// Polyfill globals required by PixiJS
global.window = window;
global.document = document;
global.navigator = window.navigator;
global.Image = Image;
global.HTMLElement = window.HTMLElement;
global.HTMLCanvasElement = window.HTMLCanvasElement;
global.HTMLVideoElement = window.HTMLVideoElement;
global.CanvasRenderingContext2D = CanvasRenderingContext2D;

// Mock requestAnimationFrame
global.requestAnimationFrame = (callback) => {
    return setTimeout(() => callback(Date.now()), 1000 / 60);
};

global.cancelAnimationFrame = (id) => {
    clearTimeout(id);
};

// Polyfill Event Listeners
global.addEventListener = (type, listener) => { };
global.removeEventListener = (type, listener) => { };
global.dispatchEvent = (event) => false;

// Override createElement to return node-canvas or custom GL context
const originalCreateElement = document.createElement.bind(document);

document.createElement = (tagName) => {
    if (tagName.toLowerCase() === 'canvas') {
        const canvas = createCanvas(1280, 720); // Default size, resized by Pixi later

        // Add style property to satisfy Pixi
        canvas.style = {};

        // Add event listeners stub
        canvas.addEventListener = () => { };
        canvas.removeEventListener = () => { };

        // Override getContext to support WebGL via headless-gl
        const originalGetContext = canvas.getContext.bind(canvas);
        canvas.getContext = (type, options) => {
            if (type === 'webgl' || type === 'experimental-webgl') {
                const glContext = gl(canvas.width, canvas.height, {
                    preserveDrawingBuffer: true,
                    stencil: true,
                    ...options
                });

                if (!glContext) {
                    throw new Error('Failed to create headless WebGL context');
                }

                // Patch getExtension for extensions used by Pixi
                const originalGetExtension = glContext.getExtension.bind(glContext);
                glContext.getExtension = (name) => {
                    const ext = originalGetExtension(name);
                    // Add any specific overrides if extensions fail
                    return ext;
                };

                // Add canvas reference to context
                glContext.canvas = canvas;

                return glContext;
            }
            return originalGetContext(type, options);
        };

        return canvas;
    }
    return originalCreateElement(tagName);
};

console.log('Canvas Adapter Initialized for Headless Rendering');
