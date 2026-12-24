#!/usr/bin/env python3
"""Prints what test/test262/test262.status of a V8 checkout expects of a release build for x64 on Linux with i18n, as JSON: v8_status.py V8"""
import json, os, sys

sys.dont_write_bytecode = True
sys.path.insert(0, os.path.join(sys.argv[1], 'tools'))
from testrunner.local import statusfile


class Variables(dict):
    """Conditions on variables that are not here are false."""
    def __missing__(self, key):
        return False


v = Variables(arch='x64', system='linux', mode='release', byteorder='little', i18n=True, temporal=True)
exact, prefix = statusfile.ReadStatusFile(open(os.path.join(sys.argv[1], 'test/test262/test262.status')).read(), v)
json.dump({'exact': {k: sorted(o) for k, o in exact[''].items()}, 'prefix': {k: sorted(o) for k, o in prefix[''].items()}}, sys.stdout)
