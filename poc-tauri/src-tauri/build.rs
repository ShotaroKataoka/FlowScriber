fn main() {
    tauri_build::build();

    #[cfg(target_os = "macos")]
    {
        use std::process::Command;
        use std::path::Path;

        println!("cargo:rerun-if-changed=src/swift/ScreenRecorder.swift");
        println!("cargo:rerun-if-changed=src/swift/ScreenRecorderBridge.swift");

        let out_dir = std::env::var("OUT_DIR").unwrap();
        let lib_path = Path::new(&out_dir).join("libscreenrecorder.dylib");

        // Compile Swift code
        let status = Command::new("swiftc")
            .args(&[
                "-emit-library",
                "-parse-as-library",  // ✅ Required for @_cdecl export
                "-o", lib_path.to_str().unwrap(),
                "src/swift/ScreenRecorder.swift",
                "src/swift/ScreenRecorderBridge.swift",
                "-module-name", "ScreenRecorder",
            ])
            .status()
            .expect("Failed to compile Swift code");

        if !status.success() {
            panic!("Swift compilation failed");
        }

        // Link settings
        println!("cargo:rustc-link-search=native={}", out_dir);
        println!("cargo:rustc-link-lib=dylib=screenrecorder");
        
        // Add rpath for runtime
        println!("cargo:rustc-link-arg=-Wl,-rpath,@executable_path");
        println!("cargo:rustc-link-arg=-Wl,-rpath,{}", out_dir);
        
        // Framework links
        println!("cargo:rustc-link-lib=framework=AVFoundation");
        println!("cargo:rustc-link-lib=framework=ScreenCaptureKit");
        println!("cargo:rustc-link-lib=framework=CoreMedia");
        println!("cargo:rustc-link-lib=framework=CoreVideo");
    }
}



