"""Runs first in the chain: strips what visit.py added, so house.py's positional undo lines up."""
import sys, runpy, os
sys.argv = [sys.argv[0], '--strip']
runpy.run_path(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'visit.py'), run_name='__main__')
