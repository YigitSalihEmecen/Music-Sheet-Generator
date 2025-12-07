# Music Sheet Generator

A web-based tool for creating custom music box pattern sheets and exporting them as 3D-printable STL files.

## Features

- **Audio Playback**: Integrated audio player to listen to your pattern before printing.
- **Tempo Control**: Preset tempo buttons (90, 120, 180, 240 BPM) for quick adjustment.
- **Visual Feedback**: Real-time playback cursor and note flashing during playback.
- **3D Visualization**: Real-time 3D preview of the generated music sheet with accurate hole placement using Three.js.
- **STL Export**: Download your composed pattern as a `.stl` file ready for 3D printing.
- **Responsive Design**: Clean, dark-themed UI with consolidated controls.

## How to Use

1.  **Compose**: Click the circular notes in the "Pattern Editor" to toggle holes on/off.
2.  **Play**: Press the "Play" button to listen to your melody. Adjust tempo using the buttons.
3.  **Adjust Length**: Use the "Length" input to define the duration of your music sheet.
4.  **Preview**: Switch to the "3D View" tab to see the model.
5.  **Download**: Click "Download STL" to save the model.

## Tech Stack

- **Frontend**: Vanilla JavaScript, HTML5, CSS3
- **Audio**: Web Audio API
- **3D Rendering**: Three.js
- **Export**: STLExporter (Three.js addon)
