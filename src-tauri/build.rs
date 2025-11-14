fn main() {
    tauri_build::build();

    #[cfg(target_os = "macos")]
    {
        use std::process::Command;
        use std::path::Path;

        println!("cargo:rerun-if-changed=src/swift/ScreenRecorder.swift");
        println!("cargo:rerun-if-changed=src/swift/ScreenRecorderBridge.swift");
        println!("cargo:rerun-if-changed=src/swift/VideoProcessor.swift");
        println!("cargo:rerun-if-changed=src/swift/VideoProcessorBridge.swift");
        println!("cargo:rerun-if-changed=src/swift/DisplayManagerBridge.swift");
        println!("cargo:rerun-if-changed=src/swift/PermissionManager.swift");
        println!("cargo:rerun-if-changed=src/swift/PermissionManagerBridge.swift");

        let out_dir = std::env::var("OUT_DIR").unwrap();
        let screenrecorder_lib = Path::new(&out_dir).join("libscreenrecorder.dylib");
        let videoprocessor_lib = Path::new(&out_dir).join("libvideoprocessor.dylib");
        let displaymanager_lib = Path::new(&out_dir).join("libdisplaymanager.dylib");
        let permissionmanager_lib = Path::new(&out_dir).join("libpermissionmanager.dylib");

        // Compile ScreenRecorder Swift code
        let status = Command::new("swiftc")
            .args(&[
                "-emit-library",
                "-parse-as-library",
                "-o", screenrecorder_lib.to_str().unwrap(),
                "src/swift/ScreenRecorder.swift",
                "src/swift/ScreenRecorderBridge.swift",
                "-module-name", "ScreenRecorder",
            ])
            .status()
            .expect("Failed to compile ScreenRecorder Swift code");

        if !status.success() {
            panic!("ScreenRecorder Swift compilation failed");
        }

        // Compile VideoProcessor Swift code
        let status = Command::new("swiftc")
            .args(&[
                "-emit-library",
                "-parse-as-library",
                "-o", videoprocessor_lib.to_str().unwrap(),
                "src/swift/VideoProcessor.swift",
                "src/swift/VideoProcessorBridge.swift",
                "-module-name", "VideoProcessor",
            ])
            .status()
            .expect("Failed to compile VideoProcessor Swift code");

        if !status.success() {
            panic!("VideoProcessor Swift compilation failed");
        }

        // Compile DisplayManager Swift code
        let status = Command::new("swiftc")
            .args(&[
                "-emit-library",
                "-parse-as-library",
                "-o", displaymanager_lib.to_str().unwrap(),
                "src/swift/DisplayManagerBridge.swift",
                "-module-name", "DisplayManager",
            ])
            .status()
            .expect("Failed to compile DisplayManager Swift code");

        if !status.success() {
            panic!("DisplayManager Swift compilation failed");
        }

        // Compile PermissionManager Swift code
        let status = Command::new("swiftc")
            .args(&[
                "-emit-library",
                "-parse-as-library",
                "-o", permissionmanager_lib.to_str().unwrap(),
                "src/swift/PermissionManager.swift",
                "src/swift/PermissionManagerBridge.swift",
                "-module-name", "PermissionManager",
            ])
            .status()
            .expect("Failed to compile PermissionManager Swift code");

        if !status.success() {
            panic!("PermissionManager Swift compilation failed");
        }

        // Link settings
        println!("cargo:rustc-link-search=native={}", out_dir);
        println!("cargo:rustc-link-lib=dylib=screenrecorder");
        println!("cargo:rustc-link-lib=dylib=videoprocessor");
        println!("cargo:rustc-link-lib=dylib=displaymanager");
        println!("cargo:rustc-link-lib=dylib=permissionmanager");
        
        // Add rpath for runtime
        println!("cargo:rustc-link-arg=-Wl,-rpath,@executable_path");
        println!("cargo:rustc-link-arg=-Wl,-rpath,{}", out_dir);
        
        // Framework links
        println!("cargo:rustc-link-lib=framework=AVFoundation");
        println!("cargo:rustc-link-lib=framework=ScreenCaptureKit");
        println!("cargo:rustc-link-lib=framework=CoreMedia");
        println!("cargo:rustc-link-lib=framework=CoreVideo");
        println!("cargo:rustc-link-lib=framework=AppKit");
        println!("cargo:rustc-link-lib=framework=ApplicationServices");
    }
}


