# tts_client.py - Browser-compatible TTS with MP3 output

import subprocess
import os
import time
import platform

# Voice mapping for espeak-ng (Linux) and say (macOS)
VOICE_MAP_MACOS = {
    "Indian English": "Veena",
    "American": "Alex",
    "British": "Daniel",
    "Australian": "Karen",
    "Spanish": "Monica",
    "Arabian": "Majed",
    "Mexican": "Juan",
    "default": "Alex",
}

VOICE_MAP_LINUX = {
    "Indian English": "en-in",
    "American": "en-us",
    "British": "en-gb",
    "Australian": "en-au",
    "Spanish": "es",
    "Arabian": "ar",
    "Mexican": "es-mx",
    "default": "en-us",
}

def is_macos():
    return platform.system() == "Darwin"

def resolve_voice(accent):
    """Get voice identifier based on OS and accent"""
    if is_macos():
        return VOICE_MAP_MACOS.get(accent, VOICE_MAP_MACOS["default"])
    else:
        return VOICE_MAP_LINUX.get(accent, VOICE_MAP_LINUX["default"])

async def speak_text(text, accent, folder="tts_output"):
    """Generate speech audio file as MP3 for browser compatibility"""
    os.makedirs(folder, exist_ok=True)
    
    timestamp = int(time.time() * 1000)
    temp_filename = f"{timestamp}_temp.wav"
    temp_filepath = os.path.join(folder, temp_filename)
    final_filename = f"{timestamp}.mp3"
    final_filepath = os.path.join(folder, final_filename)
    
    try:
        if is_macos():
            # macOS: use native 'say' command → convert to MP3
            voice = resolve_voice(accent)
            subprocess.run(["say", "-v", voice, text, "-o", temp_filepath], check=True)
        else:
            # Linux: use espeak-ng with quality settings
            voice = resolve_voice(accent)
            subprocess.run(
                ["espeak-ng", "-v", voice, "-s", "100", "-p", "50", "-a", "200", "-g", "15", "-w", temp_filepath, text],
                check=True,
                capture_output=True
            )
        
        # Convert to MP3 using ffmpeg (works on both Mac and Linux)
        subprocess.run(
            ["ffmpeg", "-i", temp_filepath, "-acodec", "libmp3lame", "-b:a", "128k", "-ar", "44100", final_filepath, "-y"],
            check=True,
            capture_output=True
        )
        
        # Remove temporary WAV file
        if os.path.exists(temp_filepath):
            os.remove(temp_filepath)
            
        return final_filename
        
    except Exception as e:
        print(f"TTS Error: {e}")
        # Cleanup on error
        if os.path.exists(temp_filepath):
            os.remove(temp_filepath)
        if os.path.exists(final_filepath):
            os.remove(final_filepath)
        raise
