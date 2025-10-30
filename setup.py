"""
FlowScriber - Setup script for py2app
"""

from setuptools import setup

APP = ['src/main.py']
DATA_FILES = []
OPTIONS = {
    'argv_emulation': False,
    'packages': [
        'customtkinter',
        'mss',
        'cv2',
        'pynput',
        'PIL',
        'pptx',
        'sounddevice',
        'numpy',
        'boto3',
        'requests',
    ],
    'iconfile': None,
    'plist': {
        'CFBundleName': 'FlowScriber',
        'CFBundleDisplayName': 'FlowScriber',
        'CFBundleIdentifier': 'com.sktok.flowscriber',
        'CFBundleVersion': '0.1.0',
        'CFBundleShortVersionString': '0.1.0',
        'NSHighResolutionCapable': True,
        'NSRequiresAquaSystemAppearance': False,
        'NSCameraUsageDescription': 'FlowScriber needs access to your microphone to record audio during screen recording.',
        'NSMicrophoneUsageDescription': 'FlowScriber needs access to your microphone to record audio during screen recording.',
        'NSScreenCaptureDescription': 'FlowScriber needs screen recording permission to capture your screen.',
    },
}

setup(
    name='FlowScriber',
    app=APP,
    data_files=DATA_FILES,
    options={'py2app': OPTIONS},
    setup_requires=['py2app'],
)
