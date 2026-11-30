import os
import sys

# Ensure ml directory is on sys.path
ml_dir = os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))
if ml_dir not in sys.path:
    sys.path.insert(0, ml_dir)
