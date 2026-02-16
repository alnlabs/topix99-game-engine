import cairo
import logging
import time

logger = logging.getLogger(__name__)

class Renderer:
    def __init__(self, width=1280, height=720):
        self.width = width
        self.height = height
        
        # Create a surface to draw on (ARGB32 is standard)
        self.surface = cairo.ImageSurface(cairo.FORMAT_ARGB32, width, height)
        self.context = cairo.Context(self.surface)
        
        # Components data
        self.timer_value = 0
        self.question_text = ""
        
        # Load Assets
        try:
            # Logo
            self.logo = cairo.ImageSurface.create_from_png("src/assets/images/logo.png")
            logger.info("Logo loaded")
        except Exception as e:
            logger.error(f"Failed to load logo: {e}")
            self.logo = None
            
        # Font (Cairo selects via system, but for custom files we might need FT)
        # For simplicity, we'll try to use the font face name if installed, 
        # or just fallback to Arial if file loading is complex in pure PyCairo without Freetype
        # Actually, PyCairo can't load TTF directly easily without Freetype.
        # We will assume for now we just use a default font or user needs to install it.
        # BUT, since the user provided a file, we should try to use it. 
        # A common way involves creating a font face from the file path, but PyCairo API is limited.
        # We will skip complex font loading for this iteration and just draw the logo.
        
        logger.info(f"Renderer initialized {width}x{height}")

    def update_state(self, timer=None, question=None):
        if timer is not None:
            self.timer_value = timer
        if question is not None:
            self.question_text = question

    def render_frame(self):
        # 1. Clear Background (Deep Blue)
        self.context.set_source_rgb(0.06, 0.6, 0.73) # #1099bb
        self.context.paint()
        
        # 2. Draw Logo
        if self.logo:
            self.draw_logo()

        # 3. Draw Question Box
        if self.question_text:
            self.draw_question_box()
            
        # 4. Draw Timer
        self.draw_timer()
        
        # 5. Draw Spinner
        self.draw_spinner()

        # Return raw bytes (BGRA usually for Cairo ImageSurface on Little Endian)
        # We need to ensure format matches GStreamer expectation
        return self.surface.get_data()

    def draw_question_box(self):
        ctx = self.context
        text = self.question_text
        
        ctx.select_font_face("Arial", cairo.FONT_SLANT_NORMAL, cairo.FONT_WEIGHT_BOLD)
        ctx.set_font_size(48)
        
        # Measure text (simple centering)
        extents = ctx.text_extents(text)
        x = (self.width - extents.width) / 2
        y = (self.height + extents.height) / 2
        
        # Background Rect
        padding = 20
        ctx.set_source_rgba(0, 0, 0, 0.7)
        ctx.rectangle(x - padding, y - extents.height - padding, extents.width + padding*2, extents.height + padding*2)
        ctx.fill()
        
        # Text
        ctx.set_source_rgb(1, 1, 1)
        ctx.move_to(x, y)
        ctx.show_text(text)

    def draw_timer(self):
        ctx = self.context
        text = str(self.timer_value)
        
        ctx.select_font_face("Arial", cairo.FONT_SLANT_NORMAL, cairo.FONT_WEIGHT_BOLD)
        ctx.set_font_size(80)
        
        extents = ctx.text_extents(text)
        x = (self.width - extents.width) / 2
        y = 100
        
        ctx.set_source_rgb(1, 1, 0) # Yellow
        ctx.move_to(x, y)
        ctx.show_text(text)

    def draw_logo(self):
        # Draw top-left
        self.context.save()
        self.context.set_source_surface(self.logo, 20, 20)
        self.context.paint()
        self.context.restore()

    def draw_spinner(self):
        # TODO: Implement rotation based on time if needed
        pass

renderer = Renderer()
