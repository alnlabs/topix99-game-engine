import gi
import logging
import sys
import os

gi.require_version('Gst', '1.0')
from gi.repository import Gst, GLib

logger = logging.getLogger(__name__)

# Initialize GStreamer
try:
    Gst.init(None)
except Exception as e:
    logger.error(f"Failed to initialize GStreamer: {e}")

class Streamer:
    def __init__(self, rtmp_url=None):
        self.pipeline = None
        self.appsrc = None
        self.rtmp_url = rtmp_url or os.getenv("RTMP_URL")
        self.loop = None
        self.is_streaming = False

    def start(self):
        if self.is_streaming:
            return

        logger.info(f"Starting GStreamer pipeline to {self.rtmp_url}")

        # Pipeline definition
        # appsrc -> videoparse -> videocontvert -> x264enc -> flvmux -> rtmpsink
        
        # Cairo produces ARGB32 (which is usually BGRA or ARGB depending on endianness)
        # We'll assume BGRA for now and let videoconvert handle it
        
        pipeline_str = (
            "flvmux name=mux streamable=true ! rtmpsink location={rtmp_url} "
            "appsrc name=source format=time is-live=true do-timestamp=true "
            "! video/x-raw,format=BGRA,width=1280,height=720,framerate=30/1 "
            "! videoconvert "
            "! x264enc tune=zerolatency bitrate=2500 speed-preset=ultrafast key-int-max=60 "
            "! mux. "
            "audiotestsrc wave=silence is-live=true "
            "! audio/x-raw,rate=44100,channels=2 "
            "! audioconvert "
            "! avenc_aac "
            "! mux."
        ).format(rtmp_url=self.rtmp_url if self.rtmp_url else "fakesink")

        try:
            self.pipeline = Gst.parse_launch(pipeline_str)
        except Exception as e:
            logger.error(f"Failed to create pipeline: {e}")
            return

        self.appsrc = self.pipeline.get_by_name("source")
        
        # Start playing
        ret = self.pipeline.set_state(Gst.State.PLAYING)
        if ret == Gst.StateChangeReturn.FAILURE:
            logger.error("Unable to set the pipeline to the playing state.")
            return

        self.is_streaming = True
        logger.info("GStreamer pipeline started")

    def push_frame(self, data):
        if not self.is_streaming or not self.appsrc:
            return

        # Create GStreamer buffer
        buf = Gst.Buffer.new_wrapped(data)
        
        # Push buffer
        # In a real app we need to handle timestamps (PTS/DTS)
        # For simple cases, do-timestamp=true in appsrc handles it based on clock
        self.appsrc.emit("push-buffer", buf)

    def stop(self):
        if self.pipeline:
            self.pipeline.set_state(Gst.State.NULL)
        self.is_streaming = False
        logger.info("GStreamer pipeline stopped")

streamer = Streamer()
