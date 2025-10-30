# -*- mode: python ; coding: utf-8 -*-

a = Analysis(
    ['src/main.py'],
    pathex=['src'],
    binaries=[],
    datas=[],
    hiddenimports=[
        'customtkinter',
        'PIL._tkinter_finder',
    ],
    hookspath=[],
    hooksconfig={},
    runtime_hooks=[],
    excludes=[],
    noarchive=False,
)

pyz = PYZ(a.pure)

exe = EXE(
    pyz,
    a.scripts,
    [],
    exclude_binaries=True,
    name='FlowScriber',
    debug=False,
    bootloader_ignore_signals=False,
    strip=False,
    upx=True,
    console=False,
    disable_windowed_traceback=False,
    argv_emulation=False,
    target_arch=None,
    codesign_identity=None,
    entitlements_file=None,
)

coll = COLLECT(
    exe,
    a.binaries,
    a.datas,
    strip=False,
    upx=True,
    upx_exclude=[],
    name='FlowScriber',
)

app = BUNDLE(
    coll,
    name='FlowScriber.app',
    icon=None,
    bundle_identifier='com.sktok.flowscriber',
    version='0.1.0',
    info_plist={
        'CFBundleName': 'FlowScriber',
        'CFBundleDisplayName': 'FlowScriber',
        'CFBundleShortVersionString': '0.1.0',
        'CFBundleVersion': '0.1.0',
        'NSHighResolutionCapable': True,
        'NSRequiresAquaSystemAppearance': False,
        'NSCameraUsageDescription': 'FlowScriber needs access to your microphone to record audio.',
        'NSMicrophoneUsageDescription': 'FlowScriber needs access to your microphone to record audio.',
        'NSScreenCaptureDescription': 'FlowScriber needs screen recording permission.',
    },
)
