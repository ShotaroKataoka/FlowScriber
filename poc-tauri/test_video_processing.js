const { invoke } = require('@tauri-apps/api/core');

async function test() {
  try {
    console.log('Processing session frames...');
    const result = await invoke('process_session_frames', { 
      sessionId: 'session_20251108_165116' 
    });
    console.log('Success:', result);
  } catch (error) {
    console.error('Error:', error);
  }
}

test();
