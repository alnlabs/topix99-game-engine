#!/bin/bash
export PYTHONUNBUFFERED=1
export GI_TYPELIB_PATH=/opt/homebrew/Cellar/gstreamer/1.28.0_2/lib/girepository-1.0:$GI_TYPELIB_PATH
export GI_TYPELIB_PATH=/opt/homebrew/Cellar/gstreamer/1.28.0_2/lib/girepository-1.0:$GI_TYPELIB_PATH
export DYLD_LIBRARY_PATH=/opt/homebrew/lib:$DYLD_LIBRARY_PATH
export GST_REGISTRY_FORK=no
export RTMP_URL='rtmp://a.rtmp.youtube.com/live2/x574-5qrb-pjtx-0vrv-a2ed'

echo "Starting Python Engine..."
python3 examples/main.py
